// Resets demo account passwords to SEED_DEMO_PASSWORD without deleting issues or notifications.
import mongoose from "mongoose";
import "./config/env.js";
import { connectDB } from "./config/db.js";
import { getDemoPassword, upsertDemoUsers } from "./services/demoUsers.js";

async function run() {
  const password = getDemoPassword();
  await connectDB();
  console.log(`[reset-demo] Database host: ${mongoose.connection.host}`);
  const users = await upsertDemoUsers(password);
  console.log(`[reset-demo] Password set for: ${Object.keys(users).join(", ")}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("[reset-demo] Failed:", err.message);
  process.exit(1);
});
