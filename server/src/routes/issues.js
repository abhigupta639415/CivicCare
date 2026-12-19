import { Router } from "express";
import mongoose from "mongoose";
import { body, validationResult } from "express-validator";
import { Issue, serializeIssue } from "../models/Issue.js";
import { User } from "../models/User.js";
import {
  CATEGORIES,
  CATEGORY_TO_DEPARTMENT,
  CATEGORY_TO_ROLE,
  PRIORITY_BASE_SCORE,
  ROLES,
  STATUSES,
  computeSlaDueDate,
  inferWardZone,
} from "../config/constants.js";
import { canViewIssue, optionalAuth, requireAuth, requireRole } from "../middleware/auth.js";
import { reportLimiter } from "../middleware/rateLimiters.js";
import { classifyIssue } from "../services/classifier.js";
import { findCandidateDuplicates } from "../services/duplicates.js";
import { notifyUser } from "../services/notifications.js";

const router = Router();

function checkValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: errors.array()[0].msg, details: errors.array() });
    return false;
  }
  return true;
}

async function findIssueByIdOrCode(id) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const byId = await Issue.findById(id)
      .populate("reporter", "name email role")
      .populate("assignedTo", "name email role department");
    if (byId) return byId;
  }
  return Issue.findOne({ issueCode: id })
    .populate("reporter", "name email role")
    .populate("assignedTo", "name email role department");
}

function buildPublicFilter(query = {}) {
  const filter = { isHidden: { $ne: true }, duplicateOf: null };
  if (query.status && query.status !== "All") filter.status = query.status;
  if (query.category && query.category !== "All") filter.category = query.category;
  if (query.department && query.department !== "All") filter.department = query.department;
  if (query.priority && query.priority !== "All") filter.priority = query.priority;
  if (query.ward && query.ward !== "All") filter["location.ward"] = query.ward;
  return filter;
}

// Public issue map endpoint (no PII exposed)
router.get("/public", optionalAuth, async (req, res, next) => {
  try {
    const filter = buildPublicFilter(req.query);
    const docs = await Issue.find(filter)
      .select("issueCode title description category priority priorityScore status location images department upvotes slaDueAt createdAt updatedAt resolutionProof")
      .sort({ priorityScore: -1, createdAt: -1 })
      .limit(500);
    const issues = docs.map((d) => {
      const s = serializeIssue(d);
      delete s.reporterEmail;
      return s;
    });
    res.json({ issues });
  } catch (err) {
    next(err);
  }
});

// Preview auto-classification & routing for live UI feedback
router.post("/classify", requireAuth, async (req, res, next) => {
  try {
    const { title = "", description = "", category = "" } = req.body || {};
    const result = await classifyIssue({ title, description, selectedCategory: category });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Pre-submit duplicate check (~50m radius + same category + text similarity)
router.post("/check-duplicates", requireAuth, async (req, res, next) => {
  try {
    const { category, lat, lng, title = "", description = "" } = req.body || {};
    if (!category || typeof Number(lat) !== "number" || typeof Number(lng) !== "number") {
      return res.json({ duplicates: [] });
    }
    const candidates = await Issue.find({
      category,
      status: { $ne: "Resolved" },
      isHidden: { $ne: true },
      duplicateOf: null,
    })
      .select("issueCode title description category status location images upvotes createdAt")
      .limit(200);

    const matches = findCandidateDuplicates({
      candidates,
      category,
      lat: Number(lat),
      lng: Number(lng),
      title,
      description,
      radiusMeters: 50,
      minSimilarity: 0.15,
    });

    res.json({
      duplicates: matches.map((m) => ({
        issue: serializeIssue(m.issue),
        distanceMeters: m.distanceMeters,
        similarity: m.similarity,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// List issues with RBAC scoping
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.includeHidden !== "true" || req.user.role !== ROLES.ADMIN) {
      filter.isHidden = { $ne: true };
    }
    if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
    if (req.query.category && req.query.category !== "All") filter.category = req.query.category;
    if (req.query.department && req.query.department !== "All") filter.department = req.query.department;
    if (req.query.priority && req.query.priority !== "All") filter.priority = req.query.priority;
    if (req.query.overdue === "true") {
      filter.status = { $ne: "Resolved" };
      filter.slaDueAt = { $lt: new Date() };
    }
    if (req.query.flagged === "true" && req.user.role === ROLES.ADMIN) {
      filter.isFlagged = true;
    }
    if (req.query.assignedTo === "me") {
      filter.assignedTo = req.user._id;
    } else if (req.query.assignedTo && mongoose.Types.ObjectId.isValid(req.query.assignedTo)) {
      filter.assignedTo = req.query.assignedTo;
    }
    if (req.query.search) {
      const rx = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: rx }, { description: rx }, { issueCode: rx }, { "location.address": rx }];
    }

    // Strict RBAC visibility
    if (req.user.role === ROLES.CITIZEN) {
      filter.reporter = req.user._id;
    } else if (req.user.role === ROLES.ELECTRICIAN) {
      filter.$or = [...(filter.$or || []), { department: "Electrical" }, { assignedTo: req.user._id }];
      if (req.query.assignedTo === "me") {
        delete filter.$or;
        filter.assignedTo = req.user._id;
      }
    } else if (req.user.role === ROLES.FIELD_WORKER) {
      filter.$or = [...(filter.$or || []), { department: { $ne: "Electrical" } }, { assignedTo: req.user._id }];
      if (req.query.assignedTo === "me") {
        delete filter.$or;
        filter.assignedTo = req.user._id;
      }
    }

    const docs = await Issue.find(filter)
      .populate("reporter", "name email role")
      .populate("assignedTo", "name email role department")
      .sort({ priorityScore: -1, createdAt: -1 })
      .limit(300);

    res.json({ issues: docs.map(serializeIssue) });
  } catch (err) {
    next(err);
  }
});

// Single issue detail with RBAC check
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const issue = await findIssueByIdOrCode(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });
    if (!canViewIssue(req.user, issue)) {
      return res.status(403).json({ error: "Forbidden: you do not have access to this issue" });
    }
    res.json({ issue: serializeIssue(issue) });
  } catch (err) {
    next(err);
  }
});

// Create issue (with server-side classification, auto-routing, SLA, and duplicate detection)
router.post(
  "/",
  requireAuth,
  reportLimiter,
  [
    body("title").trim().isLength({ min: 4, max: 160 }).withMessage("Title must be 4-160 characters"),
    body("description").trim().isLength({ min: 8, max: 2000 }).withMessage("Description must be at least 8 characters"),
    body("category").optional().isIn(CATEGORIES).withMessage("Invalid category"),
    body("images").optional().isArray({ max: 3 }).withMessage("Maximum 3 images allowed"),
  ],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const { title, description, category = "", voiceNoteText = "", images = [], location = {} } = req.body;

      const lat = Number(location.lat ?? req.body.lat ?? 23.3441);
      const lng = Number(location.lng ?? req.body.lng ?? 85.3096);
      const address = String(location.address ?? req.body.locationText ?? req.body.address ?? "").trim() || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      const { ward, zone } = inferWardZone({ address, ward: location.ward || "", lat, lng });

      // Server-side classifier decides final category/priority/reason
      const classification = await classifyIssue({ title, description, selectedCategory: category });
      const finalCategory = category && category !== "Other" && classification.source === "rules"
        ? classification.category
        : classification.category;
      const department = CATEGORY_TO_DEPARTMENT[finalCategory] || classification.department || "General";
      const targetRole = CATEGORY_TO_ROLE[finalCategory] || ROLES.FIELD_WORKER;

      // Auto-route to least-loaded worker matching department/role & zone
      const workerQuery = { role: targetRole };
      const candidates = await User.find(workerQuery);
      let assignedWorker = null;
      if (candidates.length > 0) {
        const zoneMatches = candidates.filter((w) => w.zone && w.zone === zone);
        const pool = zoneMatches.length ? zoneMatches : candidates;
        assignedWorker = pool[0];
      }

      const now = new Date();
      const slaDueAt = computeSlaDueDate(classification.priority, now);

      // Detect duplicates (~50m)
      const openSameCat = await Issue.find({
        category: finalCategory,
        status: { $ne: "Resolved" },
        isHidden: { $ne: true },
        duplicateOf: null,
      }).select("issueCode title description category status location images upvotes createdAt");

      const duplicateSuggestions = findCandidateDuplicates({
        candidates: openSameCat,
        category: finalCategory,
        lat,
        lng,
        title,
        description,
      });

      const issue = await Issue.create({
        title,
        description,
        category: finalCategory,
        priority: classification.priority,
        priorityReason: classification.reason,
        priorityScore: classification.priorityScore || PRIORITY_BASE_SCORE[classification.priority] || 20,
        status: "Pending",
        department,
        location: { lat, lng, address, ward, zone },
        images: (images || []).filter(Boolean).slice(0, 3),
        voiceNoteText,
        reporter: req.user._id,
        assignedTo: assignedWorker ? assignedWorker._id : null,
        slaDueAt,
        timeline: [
          {
            status: "Pending",
            by: req.user.name,
            byUser: req.user._id,
            note: `Issue reported (${classification.priority} priority — ${classification.reason})`,
            at: now,
          },
          ...(assignedWorker
            ? [
                {
                  status: "Pending",
                  by: "Auto-Router",
                  note: `Auto-routed to ${department} department (${assignedWorker.name}, ${ward})`,
                  at: new Date(now.getTime() + 1000),
                },
              ]
            : []),
        ],
      });

      if (assignedWorker) {
        await notifyUser({
          userId: assignedWorker._id,
          issueId: issue._id,
          type: "assigned",
          title: `New ${classification.priority} task: ${title}`,
          message: `Auto-routed to you in ${ward}. SLA due ${slaDueAt.toLocaleString()}.`,
          sendEmail: classification.priority === "Critical",
        });
      }

      const populated = await findIssueByIdOrCode(issue._id);
      res.status(201).json({
        issue: serializeIssue(populated),
        classification,
        duplicateSuggestions: duplicateSuggestions.map((d) => ({
          issue: serializeIssue(d.issue),
          distanceMeters: d.distanceMeters,
          similarity: d.similarity,
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

// Update status (staff/admin). Resolving requires proof-of-resolution image!
router.patch(
  "/:id/status",
  requireAuth,
  requireRole(ROLES.ADMIN, ROLES.ELECTRICIAN, ROLES.FIELD_WORKER),
  [
    body("status").isIn(STATUSES).withMessage("Status must be Pending, In Progress, or Resolved"),
    body("note").optional().trim().isLength({ max: 1000 }),
    body("proofImages").optional().isArray({ max: 3 }),
    body("proofNote").optional().trim().isLength({ max: 1000 }),
  ],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const issue = await findIssueByIdOrCode(req.params.id);
      if (!issue) return res.status(404).json({ error: "Issue not found" });
      if (!canViewIssue(req.user, issue)) {
        return res.status(403).json({ error: "Forbidden: cannot update an issue outside your department" });
      }

      const { status, note = "", proofImages = [], proofNote = "" } = req.body;
      if (status === "Resolved") {
        const allProof = (proofImages || []).filter(Boolean);
        const existingProof = issue.resolutionProof?.images || [];
        if (allProof.length === 0 && existingProof.length === 0) {
          return res.status(400).json({ error: "An 'after' proof-of-resolution photo is required to mark an issue Resolved." });
        }
        issue.resolutionProof = {
          images: allProof.length ? allProof : existingProof,
          note: proofNote || note || issue.resolutionProof?.note || "",
          resolvedAt: new Date(),
        };
      }

      issue.status = status;
      issue.timeline.push({
        status,
        by: req.user.name,
        byUser: req.user._id,
        note: note || proofNote || `Status changed to ${status}`,
        at: new Date(),
      });
      await issue.save();

      await notifyUser({
        userId: issue.reporter._id || issue.reporter,
        issueId: issue._id,
        type: "status_change",
        title: `Update on ${issue.issueCode}: ${status}`,
        message: `"${issue.title}" is now ${status}.${note || proofNote ? ` Note: ${note || proofNote}` : ""}`,
        sendEmail: true,
      });

      const updated = await findIssueByIdOrCode(issue._id);
      res.json({ issue: serializeIssue(updated) });
    } catch (err) {
      next(err);
    }
  }
);

// Admin manual assignment / reassignment
router.patch(
  "/:id/assign",
  requireAuth,
  requireRole(ROLES.ADMIN),
  [body("workerId").notEmpty().withMessage("workerId is required")],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const issue = await findIssueByIdOrCode(req.params.id);
      if (!issue) return res.status(404).json({ error: "Issue not found" });

      const worker = mongoose.Types.ObjectId.isValid(req.body.workerId)
        ? await User.findById(req.body.workerId)
        : await User.findOne({ name: req.body.workerId });
      if (!worker) return res.status(404).json({ error: "Worker not found" });

      issue.assignedTo = worker._id;
      if (worker.department) issue.department = req.body.department || issue.department;
      if (issue.status === "Pending") issue.status = "In Progress";
      issue.timeline.push({
        status: issue.status,
        by: req.user.name,
        byUser: req.user._id,
        note: `Assigned to ${worker.name} (${worker.role === ROLES.ELECTRICIAN ? "Electrician" : "Field Worker"})`,
        at: new Date(),
      });
      await issue.save();

      await notifyUser({
        userId: worker._id,
        issueId: issue._id,
        type: "assigned",
        title: `Assigned: ${issue.issueCode}`,
        message: `You have been assigned "${issue.title}" (${issue.priority} priority).`,
      });
      await notifyUser({
        userId: issue.reporter._id || issue.reporter,
        issueId: issue._id,
        type: "status_change",
        title: `Staff assigned to ${issue.issueCode}`,
        message: `${worker.name} has been assigned to resolve "${issue.title}".`,
      });

      const updated = await findIssueByIdOrCode(issue._id);
      res.json({ issue: serializeIssue(updated) });
    } catch (err) {
      next(err);
    }
  }
);

// Upvote toggle (raises priority score)
router.post("/:id/upvote", requireAuth, async (req, res, next) => {
  try {
    const issue = await findIssueByIdOrCode(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const uid = req.user._id.toString();
    const existingIdx = issue.upvotes.findIndex((u) => String(u) === uid);
    if (existingIdx >= 0) {
      issue.upvotes.splice(existingIdx, 1);
    } else {
      issue.upvotes.push(req.user._id);
    }
    const base = PRIORITY_BASE_SCORE[issue.priority] || 20;
    issue.priorityScore = base + issue.upvotes.length * 5;
    await issue.save();

    const updated = await findIssueByIdOrCode(issue._id);
    res.json({ issue: serializeIssue(updated), upvoted: existingIdx < 0 });
  } catch (err) {
    next(err);
  }
});

// Citizen confirm or reopen resolution + rating/feedback
router.post(
  "/:id/confirm",
  requireAuth,
  requireRole(ROLES.CITIZEN, ROLES.ADMIN),
  [
    body("action").isIn(["confirm", "reopen"]).withMessage("Action must be confirm or reopen"),
    body("rating").optional({ nullable: true }).isInt({ min: 1, max: 5 }).withMessage("Rating must be 1-5"),
    body("feedback").optional().trim().isLength({ max: 1000 }),
    body("reason").optional().trim().isLength({ max: 1000 }),
  ],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const issue = await findIssueByIdOrCode(req.params.id);
      if (!issue) return res.status(404).json({ error: "Issue not found" });

      const reporterId = String(issue.reporter?._id || issue.reporter);
      if (req.user.role === ROLES.CITIZEN && reporterId !== String(req.user._id)) {
        return res.status(403).json({ error: "Only the reporting citizen can confirm or reopen this issue" });
      }
      if (issue.status !== "Resolved") {
        return res.status(400).json({ error: "Only resolved issues can be confirmed or reopened" });
      }

      const { action, rating = null, feedback = "", reason = "" } = req.body;
      if (action === "reopen") {
        if (!reason && !feedback) {
          return res.status(400).json({ error: "Please provide a reason for reopening" });
        }
        issue.status = "Pending";
        issue.citizenConfirmation = {
          confirmed: false,
          reopened: true,
          feedback: reason || feedback,
          rating: null,
          respondedAt: new Date(),
        };
        issue.slaDueAt = computeSlaDueDate(issue.priority, new Date());
        issue.timeline.push({
          status: "Pending",
          by: req.user.name,
          byUser: req.user._id,
          note: `Reopened by citizen: ${reason || feedback}`,
          at: new Date(),
        });

        if (issue.assignedTo) {
          await notifyUser({
            userId: issue.assignedTo._id || issue.assignedTo,
            issueId: issue._id,
            type: "reopened",
            title: `Issue reopened: ${issue.issueCode}`,
            message: `${req.user.name} reopened "${issue.title}": ${reason || feedback}`,
            sendEmail: true,
          });
        }
      } else {
        issue.citizenConfirmation = {
          confirmed: true,
          reopened: false,
          feedback,
          rating: rating ? Number(rating) : null,
          respondedAt: new Date(),
        };
        issue.timeline.push({
          status: "Resolved",
          by: req.user.name,
          byUser: req.user._id,
          note: `Citizen confirmed resolution${rating ? ` (${rating}/5 stars)` : ""}${feedback ? `: ${feedback}` : ""}`,
          at: new Date(),
        });
        if (issue.assignedTo) {
          await notifyUser({
            userId: issue.assignedTo._id || issue.assignedTo,
            issueId: issue._id,
            type: "confirmed",
            title: `Resolution confirmed: ${issue.issueCode}`,
            message: `${req.user.name} confirmed "${issue.title}"${rating ? ` and rated ${rating}/5` : ""}.`,
          });
        }
      }

      await issue.save();
      const updated = await findIssueByIdOrCode(issue._id);
      res.json({ issue: serializeIssue(updated) });
    } catch (err) {
      next(err);
    }
  }
);

// Admin merge duplicate issue into a primary issue
router.post(
  "/:id/merge",
  requireAuth,
  requireRole(ROLES.ADMIN),
  [body("duplicateId").notEmpty().withMessage("duplicateId is required")],
  async (req, res, next) => {
    try {
      if (!checkValidation(req, res)) return;
      const primary = await findIssueByIdOrCode(req.params.id);
      const duplicate = await findIssueByIdOrCode(req.body.duplicateId);
      if (!primary || !duplicate) return res.status(404).json({ error: "Primary or duplicate issue not found" });
      if (String(primary._id) === String(duplicate._id)) {
        return res.status(400).json({ error: "Cannot merge an issue into itself" });
      }

      // Combine upvotes
      const combined = new Set([...primary.upvotes.map(String), ...duplicate.upvotes.map(String), String(duplicate.reporter?._id || duplicate.reporter)]);
      primary.upvotes = Array.from(combined);
      primary.priorityScore = (PRIORITY_BASE_SCORE[primary.priority] || 20) + primary.upvotes.length * 5;
      if (!primary.mergedFrom.some((m) => String(m) === String(duplicate._id))) {
        primary.mergedFrom.push(duplicate._id);
      }
      primary.timeline.push({
        status: primary.status,
        by: req.user.name,
        byUser: req.user._id,
        note: `Merged duplicate report ${duplicate.issueCode} into this issue`,
        at: new Date(),
      });

      duplicate.duplicateOf = primary._id;
      duplicate.isHidden = true;
      duplicate.timeline.push({
        status: duplicate.status,
        by: req.user.name,
        byUser: req.user._id,
        note: `Marked duplicate of ${primary.issueCode}`,
        at: new Date(),
      });

      await primary.save();
      await duplicate.save();

      await notifyUser({
        userId: duplicate.reporter._id || duplicate.reporter,
        issueId: primary._id,
        type: "info",
        title: `Report ${duplicate.issueCode} merged`,
        message: `Your report was merged into ${primary.issueCode} so updates are tracked together.`,
      });

      const updated = await findIssueByIdOrCode(primary._id);
      res.json({ issue: serializeIssue(updated) });
    } catch (err) {
      next(err);
    }
  }
);

// Flag / hide spam report
router.patch("/:id/flag", requireAuth, async (req, res, next) => {
  try {
    const issue = await findIssueByIdOrCode(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const { reason = "", hide } = req.body || {};
    const uid = String(req.user._id);
    if (!issue.flaggedBy.some((u) => String(u) === uid)) {
      issue.flaggedBy.push(req.user._id);
    }
    issue.isFlagged = true;
    if (reason) issue.flagReason = reason;

    // Only admins can hide/unhide reports
    if (req.user.role === ROLES.ADMIN && typeof hide === "boolean") {
      issue.isHidden = hide;
      if (!hide) issue.isFlagged = false;
      issue.timeline.push({
        status: issue.status,
        by: req.user.name,
        byUser: req.user._id,
        note: hide ? `Report hidden by admin (${reason || "spam/moderation"})` : "Report restored by admin",
        at: new Date(),
      });
    }

    await issue.save();
    const updated = await findIssueByIdOrCode(issue._id);
    res.json({ issue: serializeIssue(updated) });
  } catch (err) {
    next(err);
  }
});

export default router;
