import dotenv from "dotenv";

dotenv.config();

const clientOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/civiccare", 
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-insecure-jwt-secret-change-in-env"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientOrigins,
  // Where links in emails lead: the public site rather than a local copy
  appUrl: (process.env.APP_URL || clientOrigins.find((origin) => origin.startsWith("https://")) || clientOrigins[0]).replace(/\/+$/, ""),
  // What municipal officers type in to create their account. They make the codes for all other staff themselves.
  // Shorter codes are not accepted: they are easy to guess.
  staffSignupCode: (process.env.STAFF_SIGNUP_CODE || "").trim().length >= 8 ? process.env.STAFF_SIGNUP_CODE.trim() : "",
  brevoApiKey: process.env.BREVO_API_KEY || "",
  mailFrom: process.env.MAIL_FROM || process.env.SMTP_FROM || "CivicCare <no-reply@civiccare.local>",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
  classifier: {
    provider: (process.env.CLASSIFIER_PROVIDER || "rules").toLowerCase(),
    apiKey: process.env.AI_API_KEY || "",
  },
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
};
