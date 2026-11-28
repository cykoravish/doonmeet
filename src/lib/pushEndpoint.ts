// Which URLs we accept — and later POST to — as a browser push subscription.
//
// A subscription's endpoint is the push service of the person's browser, and
// our server sends a request to it for every notification. Accepting any URL
// would let someone make the server send requests wherever they like,
// including to services that only listen on the server itself (SSRF). So only
// the push services real browsers use are allowed.
//
// Keep this file free of any "next/…" import: the Socket.IO server sends
// pushes too (see src/lib/rateLimitStore.ts).

const PUSH_SERVICE_HOSTS = [
  "fcm.googleapis.com", // Chrome, Android, Samsung Internet, Opera, Brave, newer Edge
  "android.googleapis.com", // older Chrome subscriptions
  "push.services.mozilla.com", // Firefox (updates.push.services.mozilla.com)
  "notify.windows.com", // Edge on Windows (wns2-….notify.windows.com)
  "push.apple.com", // Safari and iPhone home-screen apps (web.push.apple.com)
];

export const PUSH_ENDPOINT_MAX = 2048;

export function isAllowedPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > PUSH_ENDPOINT_MAX) return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.username || url.password) return false;
  if (url.port && url.port !== "443") return false;
  const host = url.hostname.toLowerCase();
  return PUSH_SERVICE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/** Just the host — safe to log (the rest of an endpoint is a secret token). */
export function pushEndpointHost(value: string): string {
  try {
    return new URL(value).hostname;
  } catch {
    return "(not a URL)";
  }
}
