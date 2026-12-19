import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

async function start() {
  if (!env.jwtSecret) {
    console.error("[startup] JWT_SECRET is required in production.");
    process.exit(1);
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
