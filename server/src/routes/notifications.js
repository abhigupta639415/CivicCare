import { Router } from "express";
import { Notification } from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const items = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(40);
    res.json({
      notifications: items.map((n) => ({
        id: n._id.toString(),
        issueId: n.issue ? n.issue.toString() : null,
        type: n.type,
        title: n.title,
        message: n.message,
        read: n.read,
        createdAt: n.createdAt,
      })),
      unreadCount: items.filter((n) => !n.read).length,
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/read-all", requireAuth, async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/read", requireAuth, async (req, res, next) => {
  try {
    const item = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { read: true } },
      { new: true }
    );
    if (!item) return res.status(404).json({ error: "Notification not found" });
    res.json({ notification: { id: item._id.toString(), read: item.read } });
  } catch (err) {
    next(err);
  }
});

export default router;
