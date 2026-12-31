import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { apiLimiter } from "./middleware/rateLimiters.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.js";
import issueRoutes from "./routes/issues.js";
import statsRoutes from "./routes/stats.js";
import notificationRoutes from "./routes/notifications.js";
import uploadRoutes from "./routes/uploads.js";
import geocodeRoutes from "./routes/geocode.js";
import staffCodeRoutes from "./routes/staffCodes.js";
import { isCloudinaryConfigured } from "./services/storage.js";

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientOrigins.includes(origin) || env.clientOrigins.includes("*")) {
        return callback(null, true);
      }
      if (env.nodeEnv !== "production" && /^http:\/\/localhost:\d+$/.test(origin)) {
        return callback(null, true);
      }
      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
if (env.nodeEnv !== "test") {
  app.use(morgan("tiny"));
}

// Serve local upload fallback images in development when Cloudinary is unset
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "civiccare-server",
    storage: isCloudinaryConfigured() ? "cloudinary" : "local-fallback",
    classifier: env.classifier.provider,
    time: new Date().toISOString(),
  });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/geocode", geocodeRoutes);
app.use("/api/staff-codes", staffCodeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
