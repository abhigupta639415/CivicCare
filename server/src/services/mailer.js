import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { isDemoEmail } from "./demoUsers.js";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const TIMEOUT_MS = 10_000;

let transporter = null;

function getTransporter() {
  transporter ??= nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  });
  return transporter;
}

export function isMailConfigured() {
  return Boolean(env.brevoApiKey || env.smtp.host);
}

/** "CivicCare <hello@example.com>" as the name and the address. */
export function parseSender(value) {
  const match = value.match(/^\s*(.*?)\s*<([^<>]+)>\s*$/);
  return match ? { name: match[1] || "CivicCare", email: match[2] } : { name: "CivicCare", email: value.trim() };
}

async function sendWithBrevo({ to, subject, text }) {
  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: { "api-key": env.brevoApiKey, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ sender: parseSender(env.mailFrom), to: [{ email: to }], subject, textContent: text }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Brevo answered ${response.status}: ${(await response.text()).slice(0, 200)}`);
}

/**
 * Sends one email. Brevo is used over HTTPS when BREVO_API_KEY is set, because free Render services
 * cannot reach SMTP ports. Nothing is ever sent to the demo accounts: their addresses are made up
 * and may belong to someone else.
 */
export async function sendEmail({ to, subject, text }) {
  if (!isMailConfigured() || isDemoEmail(to)) return false;
  if (env.brevoApiKey) await sendWithBrevo({ to, subject, text });
  else await getTransporter().sendMail({ from: env.mailFrom, to, subject, text });
  return true;
}
