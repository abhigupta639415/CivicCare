import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";
import { isMailConfigured, sendEmail } from "./mailer.js";

export async function notifyUser({ userId, issueId = null, type = "status_change", title, message, sendEmail: byEmail = false }) {
  try {
    const doc = await Notification.create({
      user: userId,
      issue: issueId,
      type,
      title,
      message,
    });

    if (byEmail && isMailConfigured()) {
      const user = await User.findById(userId).select("email name");
      if (user?.email) {
        sendEmail({
          to: user.email,
          subject: `[CivicCare] ${title}`,
          text: `Hello ${user.name},\n\n${message}\n\nCivicCare, Ranchi`,
        }).catch((err) => console.warn("[mail] Failed to send email:", err.message));
      }
    }

    return doc;
  } catch (err) {
    console.warn("[notify] Failed to create notification:", err.message);
    return null;
  }
}
