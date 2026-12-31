import crypto from "node:crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { body, validationResult } from "express-validator";
import { User } from "../models/User.js";
import { ROLES } from "../config/constants.js";
import { env } from "../config/env.js";
import { requireAuth, requireRole, signToken } from "../middleware/auth.js";
import { authLimiter, resetLimiter } from "../middleware/rateLimiters.js";
import { isDemoEmail } from "../services/demoUsers.js";
import { isMailConfigured } from "../services/mailer.js";
import { finishPasswordReset, startPasswordReset } from "../services/passwordReset.js";
import { claimStaffCode, settleStaffCode } from "../services/staffCodes.js";

const router = Router();

const isRole = (value) => Object.values(ROLES).includes(value);
const DEPARTMENT_OF = { [ROLES.ADMIN]: "Administration", [ROLES.ELECTRICIAN]: "Electrical" };

/** Compares in the same time whatever was typed in, so that the code cannot be worked out letter by letter. */
function isOfficerCode(typed) {
  const digest = (text) => crypto.createHash("sha256").update(String(text).trim()).digest();
  return crypto.timingSafeEqual(digest(typed), digest(env.staffSignupCode));
}

function checkValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: errors.array()[0].msg, details: errors.array() });
    return false;
  }
  return true;
}

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Name must be 2-100 characters"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("phone").optional().trim().isLength({ max: 20 }),
    body("area").optional().trim().isLength({ max: 100 }),
    body("role").optional().custom(isRole).withMessage("Unknown role"),
    body("staffCode").optional().isString().isLength({ max: 200 }),
  ],
  async (req, res, next) => {
    let claimed = null;
    try {
      if (!checkValidation(req, res)) return;
      const { name, email, password, phone = "", area = "Ranchi", role = ROLES.CITIZEN, staffCode = "" } = req.body;
      // Staff see the complaints of other people, so only someone who was given a code can become one:
      // officers get it from whoever runs the site, all other staff from an officer
      if (role === ROLES.ADMIN) {
        if (!env.staffSignupCode) {
          return res.status(403).json({ error: "Municipal officers cannot register on this site yet", code: "STAFF_CLOSED" });
        }
        if (!isOfficerCode(staffCode)) {
          return res.status(403).json({ error: "The office code is not correct", code: "STAFF_CODE" });
        }
      }
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ error: "An account with this email already exists" });
      }
      if (role === ROLES.ELECTRICIAN || role === ROLES.FIELD_WORKER) {
        claimed = await claimStaffCode(staffCode, role);
        if (!claimed) {
          return res.status(403).json({ error: "This code does not work for this role, was used before or has expired", code: "STAFF_CODE" });
        }
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role,
        department: DEPARTMENT_OF[role] || null,
        phone,
        area,
      });
      if (claimed) {
        const code = claimed;
        claimed = null; // Used for good from here on
        await settleStaffCode(code, user).catch((err) => console.warn("[register] The code was not marked:", err.message));
      }
      const token = signToken(user);
      res.status(201).json({ token, user: user.toSafeJSON() });
    } catch (err) {
      // There is no account, so the person can try again with the same code
      if (claimed) await settleStaffCode(claimed, null).catch(() => {});
      next(err);
    }
  }
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
    body("role").optional().custom(isRole).withMessage("Unknown role"),
  ],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const { email, password, role } = req.body;
      const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      // Said only to someone who knows the password, so that it gives nothing away about an account
      if (role && role !== user.role) {
        return res.status(403).json({ error: "This account has another role", code: "WRONG_ROLE", role: user.role });
      }
      const token = signToken(user);
      res.json({ token, user: user.toSafeJSON() });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/forgot-password",
  resetLimiter,
  [body("email").isEmail().normalizeEmail().withMessage("Valid email is required")],
  (req, res) => {
    if (!checkValidation(req, res)) return;
    const { email } = req.body;
    if (isDemoEmail(email)) {
      return res.status(400).json({ error: "The password of a demo account cannot be changed", code: "DEMO_ACCOUNT" });
    }
    if (!isMailConfigured() && env.nodeEnv === "production") {
      return res.status(503).json({ error: "This site cannot send email yet", code: "NO_EMAIL" });
    }
    // The same answer, and just as fast, whether or not there is such an account
    res.json({ ok: true });
    startPasswordReset(email).catch((err) => console.error("[reset] Could not send the link:", err.message));
  }
);

router.post(
  "/reset-password",
  authLimiter,
  [
    body("token").isString().matches(/^[0-9a-f]{64}$/).withMessage("This link is not complete"),
    body("password").isString().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const user = await finishPasswordReset(req.body.token, req.body.password);
      if (!user) {
        return res.status(400).json({ error: "This link has expired or was used before", code: "BAD_LINK" });
      }
      res.json({ email: user.email, role: user.role });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/me", requireAuth, async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

router.get("/workers", requireAuth, requireRole(ROLES.ADMIN), async (_req, res, next) => {
  try {
    const workers = await User.find({
      role: { $in: [ROLES.ELECTRICIAN, ROLES.FIELD_WORKER] },
    }).sort({ role: 1, name: 1 });
    res.json({ workers: workers.map((w) => w.toSafeJSON()) });
  } catch (err) {
    next(err);
  }
});

export default router;
