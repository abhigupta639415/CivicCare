import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";

const hasCloudinary =
  Boolean(env.cloudinary.cloudName) &&
  Boolean(env.cloudinary.apiKey) &&
  Boolean(env.cloudinary.apiSecret);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

function uploadBufferToCloudinary(buffer, folder = "civiccare") {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ width: 1400, crop: "limit" }, { quality: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

function saveBufferLocally(buffer, originalName = "image.jpg") {
  if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
    fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  }
  const ext = path.extname(originalName).toLowerCase() || ".jpg";
  const safeExt = [".jpg", ".jpeg", ".png", ".webp"].includes(ext) ? ext : ".jpg";
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;
  const fullPath = path.join(LOCAL_UPLOAD_DIR, filename);
  fs.writeFileSync(fullPath, buffer);
  return `/uploads/${filename}`;
}

export function isCloudinaryConfigured() {
  return hasCloudinary;
}

export async function uploadImageFiles(files = [], folder = "civiccare") {
  if (!files.length) return [];
  const results = [];
  for (const file of files) {
    if (hasCloudinary) {
      const url = await uploadBufferToCloudinary(file.buffer, folder);
      results.push(url);
    } else {
      console.warn("[storage] Cloudinary not configured — saving image to local /uploads fallback (dev only).");
      results.push(saveBufferLocally(file.buffer, file.originalname));
    }
  }
  return results;
}
