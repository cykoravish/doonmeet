import "dotenv/config";
import { createServer } from "http";
import next from "next";
import cron from "node-cron";
import { initSocket } from "./src/lib/socket";
import { resetPresenceOnBoot } from "./src/lib/realtime/presence";
import { initQuiz, sendQuizReminders, startNightlyQuiz } from "./src/lib/quiz/engine";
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
  const io = initSocket(httpServer);
  // Doon Quiz (public chat, 9 PM). Closing "live" rounds left by a restart is
  // production-only, like the presence reset above.
  await initQuiz(io, { closeStaleRounds: !dev });
  httpServer.listen(3000, () => {
    console.log("DoonMeet running on http://localhost:3000");
  });

  // Skipped in dev by default (local dev uses the live DB); set
  // RUN_CRON_IN_DEV=true to test locally.
  if (!dev || process.env.RUN_CRON_IN_DEV === "true") {
    // Doon Quiz: push reminder at 8:45 PM, game at 9 PM (IST), every night.
    cron.schedule("45 20 * * *", () => {
      void sendQuizReminders();
    }, { timezone: "Asia/Kolkata" });
    cron.schedule("0 21 * * *", () => {
      void startNightlyQuiz();
    }, { timezone: "Asia/Kolkata" });
    console.log("[cron] Doon Quiz scheduled — reminder 8:45 PM, game 9:00 PM IST.");

    // Welcome DM from the owner to new members, 30–45 s after they join.
    cron.schedule("*/15 * * * * *", () => {
      void sendPendingWelcomeDms();
    });
  }
});
