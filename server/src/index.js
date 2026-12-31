import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

async function start() {
  if (!env.jwtSecret) {
    console.error("[startup] JWT_SECRET is required in production.");
    process.exit(1);
  }
  if (process.env.STAFF_SIGNUP_CODE && !env.staffSignupCode) {
    console.warn("[startup] STAFF_SIGNUP_CODE is shorter than 8 characters, so municipal officers cannot register.");
  }
  await connectDB();
  app.listen(env.port, () => {
    console.log(`[server] CivicCare API listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error("[startup] Fatal error:", err);
  process.exit(1);
});
