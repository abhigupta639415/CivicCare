import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { isMailConfigured, sendEmail } from "./mailer.js";

const MINUTE = 60_000;
const LIFETIME_MS = 30 * MINUTE;
const PAUSE_MS = 2 * MINUTE; // Between two emails to the same person

/** Only the hash is stored, so that a copy of the database cannot be used to change a password. */
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

function resetEmail(name, link) {
  return [
    `Hello ${name},`,
    `Someone asked to set a new password for your CivicCare account. To do so, open this link within 30 minutes:`,
    link,
    `If it was not you, ignore this email. Your password stays the same.`,
    `नमस्ते ${name},`,
    `आपके CivicCare खाते का नया पासवर्ड बनाने का अनुरोध मिला है। नया पासवर्ड बनाने के लिए ऊपर दिया गया लिंक 30 मिनट के अंदर खोलें। यदि यह अनुरोध आपने नहीं किया, तो इस ईमेल को अनदेखा करें। आपका पासवर्ड वही रहेगा।`,
    `CivicCare, Ranchi`,
  ].join("\n\n");
}

/** Emails a link to the owner of the account, if there is one. A new link replaces the one before. */
export async function startPasswordReset(email) {
  const token = crypto.randomBytes(32).toString("hex");
  const now = Date.now();
  const user = await User.findOneAndUpdate(
    {
      email,
      $or: [{ resetTokenExpires: null }, { resetTokenExpires: { $lt: new Date(now + LIFETIME_MS - PAUSE_MS) } }],
    },
    { $set: { resetTokenHash: hashToken(token), resetTokenExpires: new Date(now + LIFETIME_MS) } },
    { new: true }
  );
  if (!user) return;

  // After the #, which browsers keep to themselves: it is not sent to any server or written to a log
  const link = `${env.appUrl}/reset-password#${token}`;
  if (!isMailConfigured()) {
    if (env.nodeEnv !== "production") console.log(`[mail] Email is not set up. Link for ${email}: ${link}`);
    return;
  }
  try {
    await sendEmail({ to: user.email, subject: "Set a new CivicCare password", text: resetEmail(user.name, link) });
  } catch (err) {
    await User.updateOne({ _id: user._id }, { $unset: { resetTokenHash: 1, resetTokenExpires: 1 } });
    throw err;
  }
}

/** Sets the password if the link is still good, and uses the link up. Returns the user or null. */
export async function finishPasswordReset(token, password) {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { resetTokenHash: hashToken(token), resetTokenExpires: { $gt: new Date() } },
    {
      // Whole seconds, like the time in a session, so that signing in right afterwards works
      $set: { passwordHash, passwordChangedAt: new Date(Math.floor(Date.now() / 1000) * 1000) },
      $unset: { resetTokenHash: 1, resetTokenExpires: 1 },
    },
    { new: true }
  );
}
