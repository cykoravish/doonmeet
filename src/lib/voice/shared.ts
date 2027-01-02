// Global-chat voice call: types and limits shared by the server engine
// (src/lib/voice/engine.ts) and the browser (src/components/chat/voice/).
// Keep it free of server-only imports.
//
// Audio goes straight from phone to phone (WebRTC). The server only tells
// people who is on the call and passes the connection setup messages along.
// Nothing about a call is written to the database, and nothing is recorded.

/** At most this many people on the call; everyone on it can talk and hear. */
export const VOICE_MAX_MEMBERS = 5;

export interface VoiceMemberPublic {
  userId: string;
  name: string;
  avatar: string | null;
  muted: boolean;
  /** The platform owner ("Doon Meet"): can remove people from the call. */
  isOwner: boolean;
}

export interface VoiceCallPublic {
  callId: string;
  startedAt: string;
  members: VoiceMemberPublic[];
}

/** Sent to the whole public chat whenever the call changes (null = no call). */
export interface VoiceStateEvent {
  call: VoiceCallPublic | null;
}

export type VoiceJoinError = "full" | "muted" | "suspended" | "slow_down" | "on_call" | "error";

export type VoiceJoinResult =
  | {
      ok: true;
      callId: string;
      /** People already on the call: the newcomer connects to each of them. */
      peers: string[];
      iceServers: VoiceIceServer[];
      /** True if this join started the call. */
      started: boolean;
    }
  | { ok: false; reason: VoiceJoinError };

export interface VoiceIceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

/** WebRTC connection setup messages, passed between two people on the call. */
export type VoiceSignal =
  | { type: "offer" | "answer"; sdp: string }
  | {
      type: "ice";
      candidate: { candidate: string; sdpMid: string | null; sdpMLineIndex: number | null };
    };

/** Why the server took someone off the call (sent only to them). */
export type VoiceEndedReason = "removed" | "other_tab";
