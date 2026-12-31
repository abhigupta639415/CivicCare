import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { getDemoPassword, upsertDemoUsers } from "./services/demoUsers.js";

/** Keeps the demo accounts on the password shown on the sign-in page, where there is no shell to run `npm run reset-demo`. */
async function syncDemoAccounts() {
  try {
    await upsertDemoUsers(getDemoPassword());
    console.log("[startup] Demo accounts are up to date.");
  } catch (err) {
    console.warn("[startup] Demo accounts were not updated:", err.message);
  }
}

async function start() {
  if (!env.jwtSecret) {
    console.error("[startup] JWT_SECRET is required in production.");
    process.exit(1);
  }
  await connectDB();
  if (env.syncDemoAccounts) await syncDemoAccounts();
  app.listen(env.port, () => {
    console.log(`[server] CivicCare API listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error("[startup] Fatal error:", err);
  process.exit(1);
});
