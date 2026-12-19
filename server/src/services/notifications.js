import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";

let transporter = null;

function getTransporter() {
  if (!env.smtp.host) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    });
  }
  return transporter;
}

export async function notifyUser({ userId, issueId = null, type = "status_change", title, message, sendEmail = false }) {
  try {
    const doc = await Notification.create({
      user: userId,
      issue: issueId,
      type,
      title,
      message,
    });

    if (sendEmail && env.smtp.host) {
      const user = await User.findById(userId).select("email name");
      const mailer = getTransporter();
      if (user?.email && mailer) {
        mailer
          .sendMail({
            from: env.smtp.from,
            to: user.email,
            subject: `[CivicCare] ${title}`,
            text: `Hello ${user.name},\n\n${message}\n\n— CivicCare Ranchi`,
          })
          .catch((err) => console.warn("[mail] Failed to send email:", err.message));
      }
    }

    return doc;
  } catch (err) {
    console.warn("[notify] Failed to create notification:", err.message);
    return null;
  }
}
