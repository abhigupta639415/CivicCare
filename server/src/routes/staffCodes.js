import { Router } from "express";
import { body, validationResult } from "express-validator";
import { ROLES } from "../config/constants.js";
import { StaffCode } from "../models/StaffCode.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { createStaffCode, serializeStaffCode } from "../services/staffCodes.js";

const router = Router();

router.use(requireAuth, requireRole(ROLES.ADMIN));

router.get("/", async (_req, res, next) => {
  try {
    const codes = await StaffCode.find().sort({ createdAt: -1 }).limit(100).populate("usedBy", "name");
    res.json({ codes: codes.map(serializeStaffCode) });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/",
  [
    body("role").isIn([ROLES.ELECTRICIAN, ROLES.FIELD_WORKER]).withMessage("Choose electrician or field worker"),
    body("name").optional().isString().trim().isLength({ max: 100 }).withMessage("The name can have at most 100 characters"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
      const { role, name = "" } = req.body;
      const code = await createStaffCode({ role, name, createdBy: req.user._id });
      res.status(201).json({ code: serializeStaffCode(code) });
    } catch (err) {
      next(err);
    }
  }
);

// A code that has been used stays in the list, as a record of who joined with it
router.delete("/:id", async (req, res, next) => {
  try {
    const removed = await StaffCode.findOneAndDelete({ _id: req.params.id, usedAt: null });
    if (!removed) return res.status(404).json({ error: "This code has been used or no longer exists" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
