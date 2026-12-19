import { Router } from "express";
import { Issue } from "../models/Issue.js";
import { DEPARTMENTS, ROLES } from "../config/constants.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const filter = { isHidden: { $ne: true }, duplicateOf: null };
    if (req.user.role === ROLES.CITIZEN) {
      filter.reporter = req.user._id;
    } else if (req.user.role === ROLES.ELECTRICIAN) {
      filter.department = "Electrical";
    } else if (req.user.role === ROLES.FIELD_WORKER) {
      filter.department = { $ne: "Electrical" };
    } else if (req.query.department && req.query.department !== "All") {
      filter.department = req.query.department;
    }

    const docs = await Issue.find(filter).select(
      "category department status priority priorityScore location slaDueAt createdAt updatedAt resolutionProof citizenConfirmation"
    );

    const now = Date.now();
    const total = docs.length;
    const pending = docs.filter((i) => i.status === "Pending").length;
    const inProgress = docs.filter((i) => i.status === "In Progress").length;
    const resolved = docs.filter((i) => i.status === "Resolved").length;
    const overdue = docs.filter((i) => i.status !== "Resolved" && i.slaDueAt && new Date(i.slaDueAt).getTime() < now).length;
    const criticalOpen = docs.filter((i) => i.status !== "Resolved" && i.priority === "Critical").length;

    const byCategory = {};
    const byDepartment = {};
    const byPriority = {};
    for (const i of docs) {
      byCategory[i.category] = (byCategory[i.category] || 0) + 1;
      byDepartment[i.department] = (byDepartment[i.department] || 0) + 1;
      byPriority[i.priority] = (byPriority[i.priority] || 0) + 1;
    }

    // Department leaderboard (computed across all non-hidden issues for admins/staff)
    const allDocs =
      req.user.role === ROLES.ADMIN
        ? docs
        : await Issue.find({ isHidden: { $ne: true }, duplicateOf: null }).select(
            "department status slaDueAt createdAt updatedAt resolutionProof citizenConfirmation"
          );

    const leaderboard = DEPARTMENTS.map((dept) => {
      const list = allDocs.filter((i) => i.department === dept);
      const resList = list.filter((i) => i.status === "Resolved");
      const avgResolutionHours = resList.length
        ? Math.round(
            resList.reduce((sum, i) => {
              const end = i.resolutionProof?.resolvedAt || i.updatedAt;
              return sum + Math.max(0, new Date(end) - new Date(i.createdAt)) / 3600000;
            }, 0) / resList.length
          )
        : 0;
      const reopenedCount = list.filter((i) => i.citizenConfirmation?.reopened).length;
      const rated = list.filter((i) => typeof i.citizenConfirmation?.rating === "number");
      const avgRating = rated.length
        ? Number((rated.reduce((s, i) => s + i.citizenConfirmation.rating, 0) / rated.length).toFixed(1))
        : null;
      const overdueCount = list.filter(
        (i) => i.status !== "Resolved" && i.slaDueAt && new Date(i.slaDueAt).getTime() < now
      ).length;

      return {
        department: dept,
        total: list.length,
        resolved: resList.length,
        resolutionRate: list.length ? Math.round((resList.length / list.length) * 100) : 0,
        avgResolutionHours,
        reopenRate: list.length ? Math.round((reopenedCount / list.length) * 100) : 0,
        overdueCount,
        avgRating,
      };
    }).sort((a, b) => b.resolutionRate - a.resolutionRate || a.overdueCount - b.overdueCount);

    const heatmapPoints = allDocs
      .filter((i) => typeof i.location?.lat === "number" && typeof i.location?.lng === "number")
      .map((i) => [
        i.location.lat,
        i.location.lng,
        i.priority === "Critical" ? 1.0 : i.priority === "High" ? 0.75 : i.priority === "Medium" ? 0.5 : 0.3,
      ]);

    res.json({
      total,
      pending,
      inProgress,
      resolved,
      overdue,
      criticalOpen,
      categoryChart: Object.entries(byCategory).map(([name, value]) => ({ name, value })),
      departmentChart: Object.entries(byDepartment).map(([name, value]) => ({ name, value })),
      priorityChart: Object.entries(byPriority).map(([name, value]) => ({ name, value })),
      leaderboard,
      heatmapPoints,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
