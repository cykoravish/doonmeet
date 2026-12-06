// POST — answer a message request: { action: "accept" | "decline" }.
// Only the person the request was sent to can answer it. Declining hides it
// from them; the sender is never told. See src/lib/dmRequests.ts.
// ============================================================
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Conversation } from "@/models/Conversation";
import { Notification } from "@/models/Notification";
import { withAuth, AuthenticatedRequest } from "@/middleware/auth";
import { generalLimiter } from "@/middleware/rateLimit";
import { getIO } from "@/lib/socket";
import { acceptRequest, announceAccepted, declineRequest, requestViewFor } from "@/lib/dmRequests";

export const POST = withAuth(
  async (req: AuthenticatedRequest, { params }: { params: Promise<Record<string, string>> }) => {
    const limited = generalLimiter(req, String(req.user._id));
    if (limited) return limited;

    const { conversationId } = await params;
    if (!/^[a-f\d]{24}$/i.test(conversationId)) {
      return NextResponse.json({ success: false, message: "Invalid conversation ID" }, { status: 400 });
    }

    let action: unknown;
    try {
      action = (await req.json())?.action;
    } catch {
      // handled below
    }
    if (action !== "accept" && action !== "decline") {
      return NextResponse.json({ success: false, message: "Invalid action." }, { status: 400 });
    }

    try {
      await connectDB();
      const userId = String(req.user._id);

      const conversation = await Conversation.findOne({ _id: conversationId, participants: req.user._id })
        .select("participants status requestedBy lastMessage")
        .lean();
      if (!conversation) {
        return NextResponse.json({ success: false, message: "Conversation not found." }, { status: 404 });
      }

      const view = requestViewFor(conversation, userId);
      // Already open — nothing to do (e.g. accepted in another tab).
      if (view === "none") return NextResponse.json({ success: true, requestView: "none" });
      if (view !== "incoming" && view !== "declined") {
        return NextResponse.json(
          { success: false, message: "There's no request here to answer." },
          { status: 400 }
        );
      }

      const requesterId = conversation.requestedBy ? String(conversation.requestedBy) : null;

      if (action === "accept") {
        await acceptRequest(conversationId);
        let io = null;
        try {
          io = getIO();
        } catch {
          // Socket server not reachable from this process — still mark read.
        }
        await announceAccepted(io, conversationId, userId, requesterId);
        return NextResponse.json({ success: true, requestView: "none" });
      }

      await declineRequest(conversationId);
      // Its notifications go too — nothing left to open.
      if (requesterId) {
        const { modifiedCount } = await Notification.updateMany(
          { recipient: req.user._id, type: "dm_request", "actor.userId": requesterId, isRead: false },
          { $set: { isRead: true } }
        );
        if (modifiedCount > 0) {
          try {
            getIO().to(`user:${userId}`).emit("notification:read_bulk", { count: modifiedCount });
          } catch {
            // Socket server not reachable — the bell resyncs on next focus.
          }
        }
      }
      await Conversation.updateOne(
        { _id: conversationId },
        { $set: { [`unreadCount.${userId}`]: 0 } },
        { timestamps: false }
      );
      return NextResponse.json({ success: true, requestView: "declined" });
    } catch (error) {
      console.error("[POST /conversations/[id]/request] Error:", error);
      return NextResponse.json({ success: false, message: "Something went wrong." }, { status: 500 });
    }
  }
);
