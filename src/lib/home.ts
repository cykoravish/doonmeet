import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getPosts, type PostListItem } from "@/lib/posts";
import { getEvents, getFeaturedEvent, type FeaturedEvent } from "@/lib/events";
import { getAllPlacesWithRatings, type PlaceWithRating } from "@/lib/places";
import { getAllCommunities } from "@/lib/communities";
import { OWNER_USER_ID, isOwnerId } from "@/lib/owner";

export interface HomeEvent {
  _id: string;
  slug: string;
  title: string;
  date: string;
  location: { name: string; address: string };
  banner: string | null;
}

export interface HomeCommunity {
  _id: string;
  slug: string;
  name: string;
  category: string;
  memberCount: number;
}

export interface HomeData {
  onlineCount: number;
  /** Owner shown as online — the card offers a "Message Doon Meet" button. */
  ownerOnline: boolean;
  posts: PostListItem[];
  events: HomeEvent[];
  places: PlaceWithRating[];
  communities: HomeCommunity[];
  /** The event an admin is promoting right now, if any. */
  featuredEvent: FeaturedEvent | null;
}

// Each block fails independently — a slow/broken query hides one section
// instead of taking down the whole home page.
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.error("[home] section query failed:", error);
    return fallback;
  }
}

// The owner counts as online on the home page if they were really online
// within this window — members see someone they can message. Past it, the
// card falls back to its "say hi" text.
const OWNER_ONLINE_WINDOW_MS = 12 * 60 * 60 * 1000;

interface OnlineInfo {
  onlineCount: number;
  ownerOnline: boolean;
}

/**
 * People online, as the viewer should see it: never counts the viewer
 * themselves, and counts the owner if they were online in the last 12 hours.
 */
async function getOnlineInfo(viewerId: string | null): Promise<OnlineInfo> {
  const viewerIsOwner = isOwnerId(viewerId);
  const excludeIds = viewerId ? [OWNER_USER_ID, viewerId] : [OWNER_USER_ID];

  const [others, owner] = await Promise.all([
    User.countDocuments({
      _id: { $nin: excludeIds },
      isOnline: true,
      isActive: true,
      isDeleted: { $ne: true },
    }),
    viewerIsOwner
      ? null
      : User.findById(OWNER_USER_ID).select("isOnline lastSeenAt isActive isDeleted").lean(),
  ]);

  const ownerOnline =
    !!owner &&
    owner.isActive &&
    !owner.isDeleted &&
    (owner.isOnline ||
      (!!owner.lastSeenAt && Date.now() - new Date(owner.lastSeenAt).getTime() < OWNER_ONLINE_WINDOW_MS));

  return { onlineCount: others + (ownerOnline ? 1 : 0), ownerOnline };
}

export async function getHomeData(viewerId: string | null = null): Promise<HomeData> {
  await connectDB();

  const [online, posts, events, places, communities, featuredEvent] = await Promise.all([
    safe(() => getOnlineInfo(viewerId), { onlineCount: 0, ownerOnline: false }),
    safe(() => getPosts({ limit: 3 }), [] as PostListItem[]),
    safe(async () => {
      const docs = await getEvents({ limit: 3 });
      return JSON.parse(JSON.stringify(docs)) as HomeEvent[];
    }, [] as HomeEvent[]),
    safe(async () => (await getAllPlacesWithRatings()).slice(0, 6), [] as PlaceWithRating[]),
    safe(async () => {
      const docs = await getAllCommunities();
      return (JSON.parse(JSON.stringify(docs)) as HomeCommunity[]).slice(0, 6);
    }, [] as HomeCommunity[]),
    safe(() => getFeaturedEvent(), null),
  ]);

  return { ...online, posts, events, places, communities, featuredEvent };
}
