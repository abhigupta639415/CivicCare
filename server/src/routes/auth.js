import { Router } from "express";
import bcrypt from "bcryptjs";
import { body, validationResult } from "express-validator";
import { User } from "../models/User.js";
import { ROLES } from "../config/constants.js";
import { requireAuth, requireRole, signToken } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimiters.js";

const router = Router();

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
  ],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const { name, email, password, phone = "", area = "Ranchi" } = req.body;
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ error: "An account with this email already exists" });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: ROLES.CITIZEN, // Public registration is always citizen
        phone,
        area,
      });
      const token = signToken(user);
      res.status(201).json({ token, user: user.toSafeJSON() });
    } catch (err) {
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
  ],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const { email, password } = req.body;
      const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      const token = signToken(user);
      res.json({ token, user: user.toSafeJSON() });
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
