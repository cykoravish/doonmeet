import "dotenv/config";
import { createServer } from "http";
import next from "next";
import cron from "node-cron";
import { initSocket } from "./src/lib/socket";
import { runInactivityReminderJob } from "./src/lib/jobs/inactivityReminder";
import { resetPresenceOnBoot } from "./src/lib/realtime/presence";
import { initQuiz, sendQuizReminders, startNightlyQuiz } from "./src/lib/quiz/engine";

const dev = process.env.NODE_ENV !== "production";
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

  // Inactivity re-engagement emails — runs once a day at 10:00 AM IST.
  // Skipped in dev by default so local development doesn't fire real emails
  // on every restart; set RUN_CRON_IN_DEV=true to test it locally.
  if (!dev || process.env.RUN_CRON_IN_DEV === "true") {
    cron.schedule("0 10 * * *", () => {
      runInactivityReminderJob();
    }, { timezone: "Asia/Kolkata" });
    console.log("[cron] Inactivity reminder job scheduled — daily at 10:00 AM IST.");

    // Doon Quiz: push reminder at 8:45 PM, game at 9 PM (IST), every night.
    cron.schedule("45 20 * * *", () => {
      void sendQuizReminders();
    }, { timezone: "Asia/Kolkata" });
    cron.schedule("0 21 * * *", () => {
      void startNightlyQuiz();
    }, { timezone: "Asia/Kolkata" });
    console.log("[cron] Doon Quiz scheduled — reminder 8:45 PM, game 9:00 PM IST.");
  }
});
