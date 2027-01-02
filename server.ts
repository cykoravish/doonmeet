import "dotenv/config";
import { createServer } from "http";
import next from "next";
import cron from "node-cron";
import { initSocket } from "./src/lib/socket";
import { resetPresenceOnBoot } from "./src/lib/realtime/presence";
import { sendPendingWelcomeDms } from "./src/lib/welcomeDm";

const dev = process.env.NODE_ENV !== "production";

// pm2 logs have no time of their own; stamp each line so we can tell when
// things happened (e.g. who connected when).
if (!dev) {
  for (const level of ["log", "info", "warn", "error"] as const) {
    const original = console[level].bind(console);
    console[level] = (...args: unknown[]) => original(`[${new Date().toISOString()}]`, ...args);
  }
}
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(async () => {
  // Production only, and before listening: nobody is connected to a freshly
  // started server. Never in dev — local dev uses the LIVE database, and this
  // would mark every real user offline.
  if (!dev) await resetPresenceOnBoot();

  const httpServer = createServer((req, res) => handle(req, res));
  initSocket(httpServer);
  httpServer.listen(3000, () => {
    console.log("DoonMeet running on http://localhost:3000");
  });

  // Skipped in dev by default (local dev uses the live DB); set
  // RUN_CRON_IN_DEV=true to test locally.
  if (!dev || process.env.RUN_CRON_IN_DEV === "true") {
    // Welcome DM from the owner to new members, 30–45 s after they join.
    cron.schedule("*/15 * * * * *", () => {
      void sendPendingWelcomeDms();
    });
  }
});
