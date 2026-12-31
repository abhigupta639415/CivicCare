import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { ROLES } from "../config/constants.js";

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/** The owner of a session, or null. Setting a new password ends every session from before it. */
async function findSessionUser(token) {
  const payload = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(payload.sub);
  if (user?.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime()) return null;
  return user;
}

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const user = await findSessionUser(token);
    if (!user) {
      return res.status(401).json({ error: "User session no longer valid" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    if (token) {
      const user = await findSessionUser(token);
      if (user) req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden: insufficient permissions" });
    }
    next();
  };
}

// RBAC helper: can the authenticated user view this issue?
export function canViewIssue(user, issue) {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.CITIZEN) {
    const reporterId = String(issue.reporter?._id || issue.reporter);
    return reporterId === String(user._id);
  }
  // Staff see issues assigned to them or matching their department
  const assignedId = issue.assignedTo ? String(issue.assignedTo._id || issue.assignedTo) : null;
  if (assignedId === String(user._id)) return true;
  if (user.role === ROLES.ELECTRICIAN) return issue.department === "Electrical";
  if (user.role === ROLES.FIELD_WORKER) return issue.department !== "Electrical";
  return false;
}
