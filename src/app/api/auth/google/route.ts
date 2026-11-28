// POST /api/auth/google
// app/api/auth/google/route.ts
//
// Flow:
// 1. Frontend signs in with Google (implicit flow) → gets an ACCESS token
//    (sent as `idToken` for historical reasons)
// 2. We ask Google which app the token was issued to — it must be DoonMeet's
// 3. We read the person's verified email, name and photo from Google
// 4. Create or update user in DB
// 5. Issue our own JWT cookies — same as email login
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Session } from "@/models/Session";
import { authLimiter } from "@/middleware/rateLimit";
import { generateAccessToken, generateRefreshToken, setAuthCookies } from "@/lib/tokens";
import { getClientIp } from "@/lib/clientIp";

// DoonMeet's own Google OAuth client. Both env names are accepted in case only
// one is set on a server; they hold the same value.
const GOOGLE_CLIENT_IDS = new Set(
  [process.env.GOOGLE_CLIENT_ID, process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID].filter(
    (id): id is string => !!id
  )
);

export async function POST(req: NextRequest) {
  // Rate limit by IP
  const limited = authLimiter(req);
  if (limited) return limited;

  let idToken: string;

  try {
    const body = await req.json();
    idToken = body?.idToken;
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request body" }, { status: 400 });
  }

  if (!idToken || typeof idToken !== "string") {
    return NextResponse.json(
      { success: false, message: "Google ID token is required" },
      { status: 400 }
    );
  }

  if (GOOGLE_CLIENT_IDS.size === 0) {
    console.error("[google-auth] GOOGLE_CLIENT_ID is not set — refusing Google sign-in");
    return NextResponse.json(
      { success: false, message: "Google sign-in isn't available right now. Please use email." },
      { status: 503 }
    );
  }

  try {
    // -------------------------------------------------------
    // 1. Verify the token with Google
    // -------------------------------------------------------
    let googlePayload: {
      sub: string; // Google user ID
      email: string;
      email_verified: boolean;
      name: string;
      picture?: string;
    };

  try {
    // 1a. Which app was this token issued to? It must be DoonMeet's own
    // Google client. Without this check, an access token that ANY other
    // website got from Google (when the person used "Sign in with Google"
    // there) could be replayed here to log in as them.
    const tokenInfoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(idToken)}`
    );
    if (!tokenInfoRes.ok) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired Google token. Please try again." },
        { status: 401 }
      );
    }
    const tokenInfo = (await tokenInfoRes.json()) as { aud?: string; azp?: string; sub?: string };
    const audience = tokenInfo.aud ?? tokenInfo.azp;
    if (!audience || !GOOGLE_CLIENT_IDS.has(audience)) {
      console.warn("[google-auth] Rejected a Google token issued to another app");
      return NextResponse.json(
        { success: false, message: "That Google sign-in wasn't made for DoonMeet. Please try again." },
        { status: 401 }
      );
    }

    // 1b. The person's profile, with the same token.
    const googleRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      { headers: { Authorization: `Bearer ${idToken}` } }
    );

    if (!googleRes.ok) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired Google token. Please try again." },
        { status: 401 }
      );
    }

    const info = await googleRes.json();

    if (!info.email || !info.sub || info.sub !== tokenInfo.sub) {
      return NextResponse.json(
        { success: false, message: "Invalid Google token payload" },
        { status: 400 }
      );
    }

    if (info.email_verified !== true && info.email_verified !== "true") {
      return NextResponse.json(
        { success: false, message: "Your Google email is not verified." },
        { status: 400 }
      );
    }

    googlePayload = {
      sub: info.sub,
      email: info.email.toLowerCase(),
      email_verified: true,
      name: info.name ?? "DoonMeet User",
      picture: info.picture ?? undefined,
    };
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid or expired Google token. Please try again." },
      { status: 401 }
    );
  }

    // -------------------------------------------------------
    // 2. Find or create user in DB
    // -------------------------------------------------------
    await connectDB();

    let user = await User.findOne({ email: googlePayload.email }).select(
      "_id name email avatar role isActive googleId isVerified"
    );

    if (user) {
      // Block suspended users
      if (!user.isActive) {
        return NextResponse.json(
          {
            success: false,
            message: "Your account has been suspended. Please contact support.",
          },
          { status: 403 }
        );
      }

      // Existing email/password user — link Google to their account
      if (!user.googleId) {
        if (user.isVerified) {
          // They proved this email with a code before — Google becomes a
          // second way into their own account; their password stays.
          await User.updateOne(
            { _id: user._id },
            {
              googleId: googlePayload.sub,
              // Update avatar only if they haven't set a custom one
              ...(user.avatar === null && { avatar: googlePayload.picture }),
            }
          );
        } else {
          // Never verified: whoever signed up with this email never proved
          // they own it — it may not have been this person. Google just proved
          // it IS theirs, so the account becomes theirs alone: drop the unproven
          // name/password and any sessions. (Otherwise someone could sign up
          // with a victim's email and their own password, wait for the victim
          // to use "Continue with Google", then log in with that password.)
          await User.updateOne(
            { _id: user._id },
            {
              $set: {
                googleId: googlePayload.sub,
                isVerified: true, // Google confirmed the email
                name: googlePayload.name,
                passwordHash: null,
                ...(user.avatar === null && { avatar: googlePayload.picture ?? null }),
              },
              $unset: {
                verificationOtp: 1,
                verificationOtpExpires: 1,
                verificationOtpAttempts: 1,
                resetPasswordToken: 1,
                resetPasswordExpires: 1,
              },
            }
          );
          await Session.deleteMany({ userId: user._id });
          user.name = googlePayload.name;
        }
      }

      // Update last seen
      await User.updateOne({ _id: user._id }, { lastSeenAt: new Date() });
    } else {
      // Brand new user — create account
      user = await User.create({
        name: googlePayload.name,
        email: googlePayload.email,
        googleId: googlePayload.sub,
        avatar: googlePayload.picture ?? null,
        isVerified: true,
        role: "user",
      });
    }

    // -------------------------------------------------------
    // 3. Clean up expired sessions for this user
    // -------------------------------------------------------
    await Session.deleteMany({
      userId: user._id,
      expiresAt: { $lt: new Date() },
    });

    // -------------------------------------------------------
    // 4. Issue our JWT tokens — same flow as email login
    // -------------------------------------------------------
    const accessToken = generateAccessToken(String(user._id), user.role);
    const refreshToken = generateRefreshToken(String(user._id));

    await Session.create({
      userId: user._id,
      token: refreshToken,
      userAgent: req.headers.get("user-agent"),
      ip: getClientIp(req.headers),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Logged in with Google successfully",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
      },
      { status: 200 }
    );

    setAuthCookies(response as unknown as Response, accessToken, refreshToken);
    return response;
  } catch (error) {
    console.error("[google-auth] Error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
