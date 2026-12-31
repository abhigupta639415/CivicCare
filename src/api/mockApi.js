// ---------------------------------------------------------------
// CivicCare sample data, for the demo and for builds with VITE_USE_MOCK=true.
// Answers like the real backend, but keeps everything in this browser tab.
// No plaintext passwords are stored or returned by this module.
// ---------------------------------------------------------------

import { normalizeUser } from "../utils/roles";

/** Tokens made here start like this, which is how the app knows that someone is in the demo. */
export const TOKEN_PREFIX = "mock-jwt-";

const DELAY = 300;
const delay = (ms = DELAY) => new Promise((res) => setTimeout(res, ms));

const CATEGORY_DEPARTMENT = {
  "Pothole / Roads": "Roads",
  "Garbage / Sanitation": "Sanitation",
  "Water Leakage": "Water Supply",
  Drainage: "Drainage",
  "Streetlight / Electrical": "Electrical",
  Other: "General",
};

const SLA_HOURS = {
  Critical: 24,
  High: 48,
  Medium: 96,
  Low: 168,
};

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function addHours(iso, hours) {
  const d = new Date(iso);
  d.setHours(d.getHours() + hours);
  return d.toISOString();
}

function uid(prefix = "ISS") {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function sha256Hex(value) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(value);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return `mock-${value.length}`;
}

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash: _pw, ...safe } = u;
  return normalizeUser(safe);
}

// Mock users intentionally contain NO hardcoded credentials.
// In mock mode, demo accounts accept any non-empty password so the UI can be explored offline.
const users = [
  { id: "u1", name: "Riya Sharma", email: "citizen@civiccare.com", role: "citizen", department: null, area: "Ward 12 - Lalpur", phone: "9876543210" },
  { id: "u2", name: "Anil Verma", email: "municipal@civiccare.com", role: "municipal_admin", department: "Administration", area: "Zone A - Ranchi HQ", phone: "9876543211" },
  { id: "u3", name: "Suresh Kumar", email: "electrician@civiccare.com", role: "electrician", department: "Electrical", area: "Zone A - Central", phone: "9876543212" },
  { id: "u4", name: "Manoj Yadav", email: "fieldworker@civiccare.com", role: "field_worker", department: "Sanitation", area: "Zone A - Lalpur", phone: "9876543213" },
  { id: "u5", name: "Amit Singh", email: "amit@civiccare.com", role: "citizen", department: null, area: "Ward 14 - Main Road", phone: "9876543214" },
  { id: "u6", name: "Priya Mehta", email: "priya@civiccare.com", role: "citizen", department: null, area: "Ward 8 - Harmu", phone: "9876543215" },
];

const sampleIssues = [
  {
    id: "ISS-1001",
    title: "Deep pothole near Albert Ekka Chowk bus stop",
    category: "Pothole / Roads",
    department: "Roads",
    description: "Large pothole causing two-wheeler skids near Albert Ekka Chowk during peak hours.",
    location: { lat: 23.3701, lng: 85.3256, address: "Albert Ekka Chowk, Main Road, Ranchi", ward: "Ward 14" },
    reporterId: "u1",
    reportedBy: "Riya Sharma",
    status: "Pending",
    priority: "High",
    priorityReason: "Safety hazard reported near busy chowk",
    priorityScore: 30,
    assignedTo: null,
    assignedToId: null,
    upvotes: ["u5"],
    createdAt: daysAgo(6),
    updatedAt: daysAgo(6),
    images: [],
    timeline: [{ status: "Pending", by: "Riya Sharma", note: "Issue reported by citizen", at: daysAgo(6) }],
    resolutionProof: { images: [], note: "", resolvedAt: null },
    citizenConfirmation: { confirmed: false, reopened: false, feedback: "", rating: null },
  },
  {
    id: "ISS-1002",
    title: "Garbage bin overflowing near Lalpur Chowk",
    category: "Garbage / Sanitation",
    department: "Sanitation",
    description: "Garbage has not been collected for 5 days; strong odour affecting pedestrians and shops.",
    location: { lat: 23.3728, lng: 85.3358, address: "Lalpur Chowk, Circular Road, Ranchi", ward: "Ward 12" },
    reporterId: "u1",
    reportedBy: "Riya Sharma",
    status: "In Progress",
    priority: "Medium",
    priorityReason: "Routine sanitation backlog",
    priorityScore: 20,
    assignedTo: "Manoj Yadav",
    assignedToId: "u4",
    upvotes: ["u5", "u6"],
    createdAt: daysAgo(4),
    updatedAt: daysAgo(1),
    images: [],
    timeline: [
      { status: "Pending", by: "Riya Sharma", note: "Issue reported by citizen", at: daysAgo(4) },
      { status: "In Progress", by: "Anil Verma", note: "Assigned to field worker Manoj Yadav", at: daysAgo(1) },
    ],
    resolutionProof: { images: [], note: "", resolvedAt: null },
    citizenConfirmation: { confirmed: false, reopened: false, feedback: "", rating: null },
  },
  {
    id: "ISS-1003",
    title: "Streetlight not working near Morabadi Ground",
    category: "Streetlight / Electrical",
    department: "Electrical",
    description: "Three consecutive LED streetlights dark along Morabadi Ground east lane.",
    location: { lat: 23.3945, lng: 85.3312, address: "Morabadi Ground East Lane, Ranchi", ward: "Ward 6" },
    reporterId: "u5",
    reportedBy: "Amit Singh",
    status: "In Progress",
    priority: "High",
    priorityReason: "Public safety concern at night",
    priorityScore: 30,
    assignedTo: "Suresh Kumar",
    assignedToId: "u3",
    upvotes: [],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
    images: [],
    timeline: [
      { status: "Pending", by: "Amit Singh", note: "Issue reported by citizen", at: daysAgo(3) },
      { status: "In Progress", by: "Anil Verma", note: "Assigned to electrician Suresh Kumar", at: daysAgo(2) },
    ],
    resolutionProof: { images: [], note: "", resolvedAt: null },
    citizenConfirmation: { confirmed: false, reopened: false, feedback: "", rating: null },
  },
  {
    id: "ISS-1004",
    title: "Water pipe leakage near Harmu Housing Colony",
    category: "Water Leakage",
    department: "Water Supply",
    description: "Underground supply pipe leaking heavily, flooding nearby lanes.",
    location: { lat: 23.3565, lng: 85.3016, address: "Harmu Housing Colony, Block C, Ranchi", ward: "Ward 8" },
    reporterId: "u6",
    reportedBy: "Priya Mehta",
    status: "Resolved",
    priority: "High",
    priorityReason: "Significant water wastage and road flooding",
    priorityScore: 30,
    assignedTo: "Manoj Yadav",
    assignedToId: "u4",
    upvotes: ["u1"],
    createdAt: daysAgo(10),
    updatedAt: daysAgo(7),
    images: [],
    timeline: [
      { status: "Pending", by: "Priya Mehta", note: "Issue reported by citizen", at: daysAgo(10) },
      { status: "In Progress", by: "Manoj Yadav", note: "Field worker dispatched", at: daysAgo(9) },
      { status: "Resolved", by: "Manoj Yadav", note: "Pipe repaired and leakage stopped", at: daysAgo(7) },
    ],
    resolutionProof: {
      images: [],
      note: "Joint replaced and tested under pressure.",
      resolvedAt: daysAgo(7),
    },
    citizenConfirmation: { confirmed: true, reopened: false, feedback: "Fixed promptly, thank you!", rating: 5 },
  },
  {
    id: "ISS-1005",
    title: "Blocked drainage causing waterlogging at Kanke Road",
    category: "Drainage",
    department: "Drainage",
    description: "Stormwater drain choked with plastic debris, waterlogging after light rain.",
    location: { lat: 23.4018, lng: 85.3189, address: "Kanke Road, Near Rock Garden, Ranchi", ward: "Ward 3" },
    reporterId: "u1",
    reportedBy: "Riya Sharma",
    status: "Pending",
    priority: "Medium",
    priorityReason: "Drainage blockage affecting local traffic",
    priorityScore: 20,
    assignedTo: null,
    assignedToId: null,
    upvotes: [],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
    images: [],
    timeline: [{ status: "Pending", by: "Riya Sharma", note: "Issue reported by citizen", at: daysAgo(2) }],
    resolutionProof: { images: [], note: "", resolvedAt: null },
    citizenConfirmation: { confirmed: false, reopened: false, feedback: "", rating: null },
  },
  {
    id: "ISS-1006",
    title: "Open live wire dangling near Doranda School",
    category: "Streetlight / Electrical",
    department: "Electrical",
    description: "Damaged pole with exposed live wire posing severe hazard to students.",
    location: { lat: 23.3382, lng: 85.3247, address: "Doranda Main Road, Near School, Ranchi", ward: "Ward 28" },
    reporterId: "u5",
    reportedBy: "Amit Singh",
    status: "In Progress",
    priority: "Critical",
    priorityReason: "Live wire hazard detected near school zone",
    priorityScore: 50,
    assignedTo: "Suresh Kumar",
    assignedToId: "u3",
    upvotes: ["u1", "u6"],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
    images: [],
    timeline: [
      { status: "Pending", by: "Amit Singh", note: "Issue reported by citizen", at: daysAgo(2) },
      { status: "In Progress", by: "Suresh Kumar", note: "Electrician en route with safety gear", at: daysAgo(1) },
    ],
    resolutionProof: { images: [], note: "", resolvedAt: null },
    citizenConfirmation: { confirmed: false, reopened: false, feedback: "", rating: null },
  },
];

let issues = sampleIssues.map((i) => ({
  ...i,
  slaDueAt: addHours(i.createdAt, SLA_HOURS[i.priority] || 96),
  image: i.images[0] || "",
  lat: i.location.lat,
  lng: i.location.lng,
}));

function formatIssue(issue) {
  const isOverdue = issue.status !== "Resolved" && new Date(issue.slaDueAt) < new Date();
  return {
    ...issue,
    _id: issue.id,
    image: issue.images?.[0] || issue.image || "",
    locationText: typeof issue.location === "string" ? issue.location : issue.location?.address || "",
    lat: issue.location?.lat ?? issue.lat,
    lng: issue.location?.lng ?? issue.lng,
    isOverdue,
    upvoteCount: issue.upvotes?.length || 0,
  };
}

let notifications = [];

const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString();
let staffCodes = [
  { id: "SC-2", code: "MK7P-4XTQ", role: "field_worker", name: "Sita Devi", createdAt: inDays(-1), expiresAt: inDays(6), usedAt: null, usedBy: null },
  { id: "SC-1", code: "R9HD-2WVN", role: "electrician", name: "Suresh Kumar", createdAt: inDays(-12), expiresAt: inDays(-5), usedAt: inDays(-11), usedBy: "Suresh Kumar" },
];

// What was changed is kept until the tab is closed, so that a complaint lodged as a citizen is still
// there for the officer after a reload.
const STORE_KEY = "civiccare_sample_data";
try {
  const kept = JSON.parse(sessionStorage.getItem(STORE_KEY));
  if (kept) ({ issues, notifications, staffCodes = staffCodes } = kept);
} catch {
  // Start from the samples again
}

function keep() {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify({ issues, notifications, staffCodes }));
  } catch {
    // Too many photographs for the browser to keep: they last until the next reload
  }
}

function getSignedInId() {
  try {
    return JSON.parse(localStorage.getItem("civiccare_user"))?.id;
  } catch {
    return undefined;
  }
}

function notify(userId, issue, title, message) {
  if (!userId) return;
  notifications.unshift({ id: uid("NTF"), userId, issueId: issue.id, title, message, read: false, createdAt: new Date().toISOString() });
}

// ---------------- AUTH ----------------
const fail = (message, details) => Object.assign(new Error(message), details);

export async function loginApi({ email, password, role }) {
  await delay();
  if (!email || !password) throw new Error("Email and password are required");
  const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) throw fail("Invalid email or password", { status: 401 });
  if (user.passwordHash) {
    const hash = await sha256Hex(password);
    if (hash !== user.passwordHash) throw fail("Invalid email or password", { status: 401 });
  }
  if (role && role !== user.role) throw fail("This account has another role", { status: 403, code: "WRONG_ROLE", role: user.role });
  return { token: `${TOKEN_PREFIX}${user.id}`, user: sanitizeUser(user) };
}

let reset = null; // The one link that works, as { token, user }

/** There is no email here, so the link is written to the browser console. */
export async function forgotPasswordApi(email) {
  await delay();
  const user = users.find((u) => u.email === email.trim().toLowerCase());
  // The sample people have no password hash
  if (user && !user.passwordHash) throw fail("The password of a demo account cannot be changed", { status: 400, code: "DEMO_ACCOUNT" });
  if (user) {
    const token = await sha256Hex(`${user.email}${Math.random()}`);
    reset = { token, user };
    console.info(`[mock] Link to set a new password: /reset-password#${token}`);
  }
  return { ok: true };
}

export async function resetPasswordApi(token, password) {
  await delay();
  if (!reset || reset.token !== token) throw fail("This link has expired or was used before", { status: 400, code: "BAD_LINK" });
  const { user } = reset;
  user.passwordHash = await sha256Hex(password);
  reset = null;
  return { email: user.email, role: user.role };
}

export async function signupApi({ name, email, password, phone = "", role = "citizen", staffCode = "" }) {
  await delay();
  if (!name || !email || !password) throw new Error("All fields are required");
  const typed = staffCode.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const code = staffCodes.find((item) => item.code.replace("-", "") === typed && item.role === role && !item.usedAt && new Date(item.expiresAt) > new Date());
  // Nobody hands out the code for officers here, so any will do
  if (role === "municipal_admin" ? !typed : role !== "citizen" && !code) throw fail("This code does not work", { status: 403, code: "STAFF_CODE" });
  if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    throw fail("An account with this email already exists", { status: 409 });
  }
  const passwordHash = await sha256Hex(password);
  const newUser = {
    id: `u${users.length + 1}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
    role,
    department: role === "electrician" ? "Electrical" : null,
    area: "Ranchi",
    phone,
  };
  users.push(newUser);
  if (code) {
    Object.assign(code, { usedAt: new Date().toISOString(), usedBy: newUser.name });
    keep();
  }
  return { token: `${TOKEN_PREFIX}${newUser.id}`, user: sanitizeUser(newUser) };
}

export async function getMeApi() {
  await delay(100);
  const raw = localStorage.getItem("civiccare_user");
  if (!raw) throw new Error("Not authenticated");
  return normalizeUser(JSON.parse(raw));
}

// ---------------- ISSUES ----------------
export async function getIssues(filters = {}) {
  await delay();
  let result = [...issues].filter((i) => !i.isHidden || filters.includeHidden);
  if (filters.reporterId) {
    if (filters.reporterId === "me") {
      try {
        const u = JSON.parse(localStorage.getItem("civiccare_user") || "{}");
        result = result.filter((i) => i.reporterId === u.id);
      } catch {
        // ignore
      }
    } else {
      result = result.filter((i) => i.reporterId === filters.reporterId);
    }
  }
  if (filters.department && filters.department !== "All") result = result.filter((i) => i.department === filters.department);
  if (filters.category && filters.category !== "All") result = result.filter((i) => i.category === filters.category);
  if (filters.assignedTo) {
    if (filters.assignedTo === "me") {
      try {
        const u = JSON.parse(localStorage.getItem("civiccare_user") || "{}");
        result = result.filter((i) => i.assignedTo === u.name || i.assignedToId === u.id);
      } catch {
        // ignore parse error
      }
    } else {
      result = result.filter((i) => i.assignedTo === filters.assignedTo || i.assignedToId === filters.assignedTo);
    }
  }
  if (filters.status && filters.status !== "All") result = result.filter((i) => i.status === filters.status);
  if (filters.priority && filters.priority !== "All") result = result.filter((i) => i.priority === filters.priority);
  return result
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(formatIssue);
}

export async function getPublicIssues(filters = {}) {
  return getIssues(filters);
}

export async function getIssueById(id) {
  await delay(200);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("Issue not found");
  return formatIssue(issue);
}

export async function createIssue(payload) {
  await delay(400);
  const department = CATEGORY_DEPARTMENT[payload.category] || "General";
  const priority = payload.priority || "Medium";
  const now = new Date().toISOString();
  const images = Array.isArray(payload.images)
    ? payload.images
    : payload.image
      ? [payload.image]
      : [];
  const location =
    typeof payload.location === "object" && payload.location !== null
      ? payload.location
      : {
          lat: payload.lat ?? 23.3441,
          lng: payload.lng ?? 85.3096,
          address: payload.location || "Ranchi, Jharkhand",
          ward: payload.ward || "",
        };

  const worker = users.find((u) => u.role === (department === "Electrical" ? "electrician" : "field_worker"));
  const newIssue = {
    id: uid(),
    title: payload.title,
    description: payload.description,
    category: payload.category || "Other",
    department,
    status: "Pending",
    priority,
    priorityReason: "Assigned via mock rules",
    priorityScore: priority === "Critical" ? 40 : priority === "High" ? 30 : priority === "Medium" ? 20 : 10,
    location,
    images,
    voiceNoteText: payload.voiceNoteText || "",
    reporterId: payload.reporterId || "u1",
    reportedBy: payload.reportedBy || "Citizen",
    assignedTo: worker.name,
    assignedToId: worker.id,
    upvotes: [],
    createdAt: now,
    updatedAt: now,
    slaDueAt: addHours(now, SLA_HOURS[priority] || 96),
    timeline: [
      { status: "Pending", by: payload.reportedBy || "Citizen", note: "Issue reported by citizen", at: now },
      { status: "Pending", by: "Auto-Router", note: `Auto-routed to ${department} department (${worker.name})`, at: now },
    ],
    resolutionProof: { images: [], note: "", resolvedAt: null },
    citizenConfirmation: { confirmed: false, reopened: false, feedback: "", rating: null },
  };
  issues.unshift(newIssue);
  notify(worker.id, newIssue, `New ${priority} task: ${newIssue.title}`, `It is in the ${department} department.`);
  keep();
  return formatIssue(newIssue);
}

export async function updateIssueStatus(id, status, note = "", extras = {}) {
  await delay(250);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("Issue not found");
  const now = new Date().toISOString();
  issue.status = status;
  issue.updatedAt = now;
  if (status === "Resolved") {
    issue.resolutionProof = {
      images: extras.proofImages || issue.resolutionProof?.images || [],
      note: extras.proofNote || note || "",
      resolvedAt: now,
    };
  }
  issue.timeline.push({ status, by: extras.actorName || "Staff", note: note || `Status updated to ${status}`, at: now });
  notify(issue.reporterId, issue, `Status updated: ${issue.title}`, `Your issue is now ${status}.`);
  keep();
  return formatIssue(issue);
}

export async function assignIssue(id, workerIdOrName) {
  await delay(250);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("Issue not found");
  const worker = users.find((u) => u.id === workerIdOrName || u.name === workerIdOrName);
  const now = new Date().toISOString();
  issue.assignedTo = worker ? worker.name : workerIdOrName;
  issue.assignedToId = worker ? worker.id : null;
  issue.status = "In Progress";
  issue.updatedAt = now;
  issue.timeline.push({ status: "In Progress", by: "Municipal Admin", note: `Assigned to ${issue.assignedTo}`, at: now });
  notify(issue.assignedToId, issue, `Assigned: ${issue.id}`, `You have been assigned "${issue.title}".`);
  notify(issue.reporterId, issue, `Staff assigned to ${issue.id}`, `${issue.assignedTo} has been assigned to resolve "${issue.title}".`);
  keep();
  return formatIssue(issue);
}

export async function toggleUpvote(id, userId = "u1") {
  await delay(150);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("Issue not found");
  const idx = issue.upvotes.indexOf(userId);
  if (idx >= 0) issue.upvotes.splice(idx, 1);
  else issue.upvotes.push(userId);
  issue.priorityScore = (issue.priorityScore || 20) + (idx >= 0 ? -5 : 5);
  keep();
  return formatIssue(issue);
}

export async function confirmResolution(id, payload = {}) {
  await delay(200);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("Issue not found");
  const now = new Date().toISOString();
  if (payload.action === "reopen") {
    issue.status = "Pending";
    issue.citizenConfirmation = { confirmed: false, reopened: true, feedback: payload.reason || payload.feedback || "", rating: null };
    issue.timeline.push({ status: "Pending", by: "Citizen", note: `Reopened: ${payload.reason || "Issue persists"}`, at: now });
    issue.slaDueAt = addHours(now, SLA_HOURS[issue.priority] || 96);
    notify(issue.assignedToId, issue, `Issue reopened: ${issue.id}`, `"${issue.title}": ${payload.reason || payload.feedback || "Issue persists"}`);
  } else {
    issue.citizenConfirmation = { confirmed: true, reopened: false, feedback: payload.feedback || "", rating: payload.rating || null };
    issue.timeline.push({ status: "Resolved", by: "Citizen", note: `Confirmed resolution (${payload.rating || "-"}/5)`, at: now });
    notify(issue.assignedToId, issue, `Resolution confirmed: ${issue.id}`, `The citizen confirmed "${issue.title}".`);
  }
  issue.updatedAt = now;
  keep();
  return formatIssue(issue);
}

export async function getWorkers() {
  await delay(200);
  return users
    .filter((u) => u.role === "electrician" || u.role === "field_worker")
    .map(sanitizeUser);
}

export async function getStaffCodes() {
  await delay();
  return staffCodes.map((item) => ({ ...item }));
}

export async function createStaffCode({ role, name = "" }) {
  await delay();
  const signs = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const four = () => Array.from({ length: 4 }, () => signs[Math.floor(Math.random() * signs.length)]).join("");
  const item = {
    id: uid("SC"),
    code: `${four()}-${four()}`,
    role,
    name,
    createdAt: new Date().toISOString(),
    expiresAt: inDays(7),
    usedAt: null,
    usedBy: null,
  };
  staffCodes.unshift(item);
  keep();
  return { ...item };
}

export async function cancelStaffCode(id) {
  await delay();
  staffCodes = staffCodes.filter((item) => item.id !== id);
  keep();
}

export async function getNotifications() {
  await delay(100);
  const me = getSignedInId();
  return notifications.filter((n) => n.userId === me);
}

export async function markNotificationRead(id) {
  const n = notifications.find((x) => x.id === id);
  if (n) n.read = true;
  keep();
  return n;
}

export async function markAllNotificationsRead() {
  const me = getSignedInId();
  notifications.forEach((n) => {
    if (n.userId === me) n.read = true;
  });
  keep();
  return { ok: true };
}

export const DEPARTMENTS = ["Roads", "Sanitation", "Water Supply", "Drainage", "Electrical", "General"];
export const CATEGORIES = Object.keys(CATEGORY_DEPARTMENT);

export async function getDashboardStats(scopeDepartment) {
  await delay(200);
  const scoped = scopeDepartment ? issues.filter((i) => i.department === scopeDepartment) : issues;
  const total = scoped.length;
  const pending = scoped.filter((i) => i.status === "Pending").length;
  const inProgress = scoped.filter((i) => i.status === "In Progress" || i.status === "Assigned").length;
  const resolved = scoped.filter((i) => i.status === "Resolved").length;
  const overdue = scoped.filter((i) => i.status !== "Resolved" && new Date(i.slaDueAt) < new Date()).length;

  const byCategory = {};
  scoped.forEach((i) => {
    byCategory[i.category] = (byCategory[i.category] || 0) + 1;
  });

  const byDepartment = {};
  issues.forEach((i) => {
    byDepartment[i.department] = (byDepartment[i.department] || 0) + 1;
  });

  const leaderboard = DEPARTMENTS.map((dept) => {
    const list = issues.filter((i) => i.department === dept);
    const resList = list.filter((i) => i.status === "Resolved");
    const avgHours =
      resList.length > 0
        ? Math.round(
            resList.reduce((acc, i) => acc + (new Date(i.updatedAt) - new Date(i.createdAt)) / 3600000, 0) /
              resList.length
          )
        : 0;
    return {
      department: dept,
      total: list.length,
      resolved: resList.length,
      resolutionRate: list.length ? Math.round((resList.length / list.length) * 100) : 0,
      avgResolutionHours: avgHours,
      reopenRate: list.length ? Math.round((list.filter((i) => i.citizenConfirmation?.reopened).length / list.length) * 100) : 0,
      overdueCount: list.filter((i) => i.status !== "Resolved" && new Date(i.slaDueAt) < new Date()).length,
    };
  });

  return {
    total,
    pending,
    inProgress,
    resolved,
    overdue,
    categoryChart: Object.entries(byCategory).map(([name, value]) => ({ name, value })),
    departmentChart: Object.entries(byDepartment).map(([name, value]) => ({ name, value })),
    leaderboard,
  };
}

export async function checkDuplicates() {
  return [];
}

export async function classifyPreview({ title = "", description = "", category = "" } = {}) {
  const t = `${title} ${description}`.toLowerCase();
  if (/wire|shock|light|pole|तार|बिजली|लाइट/.test(t)) {
    return { category: "Streetlight / Electrical", priority: /live|wire|spark|करंट/.test(t) ? "Critical" : "High", department: "Electrical", reason: "Electrical keyword match" };
  }
  if (/pothole|road|गड्ढा|सड़क/.test(t)) {
    return { category: "Pothole / Roads", priority: "High", department: "Roads", reason: "Road keyword match" };
  }
  if (/water|pipe|leak|पानी|पाइप/.test(t)) {
    return { category: "Water Leakage", priority: "High", department: "Water Supply", reason: "Water keyword match" };
  }
  if (/drain|manhole|नाला|मैनहोल/.test(t)) {
    return { category: "Drainage", priority: /open manhole|खुला मैनहोल/.test(t) ? "Critical" : "Medium", department: "Drainage", reason: "Drainage keyword match" };
  }
  if (/garbage|trash|कचरा|गंदगी/.test(t)) {
    return { category: "Garbage / Sanitation", priority: "Medium", department: "Sanitation", reason: "Sanitation keyword match" };
  }
  const picked = category || "Other";
  return { category: picked, priority: "Low", department: CATEGORY_DEPARTMENT[picked], reason: "No keyword matched" };
}

export async function reverseGeocode(lat, lng) {
  return { address: `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}, Ranchi`, ward: "" };
}

export async function mergeIssues(primaryId, duplicateId) {
  await delay(200);
  const primary = issues.find((i) => i.id === primaryId);
  const duplicate = issues.find((i) => i.id === duplicateId);
  if (!primary || !duplicate) throw fail("Primary or duplicate issue not found", { status: 404 });
  if (primary === duplicate) throw fail("Cannot merge an issue into itself", { status: 400 });
  primary.upvotes = [...new Set([...primary.upvotes, ...duplicate.upvotes, duplicate.reporterId])];
  duplicate.isHidden = true;
  keep();
  return formatIssue(primary);
}

export async function flagIssue(id, { hide } = {}) {
  await delay(200);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw fail("Issue not found", { status: 404 });
  if (typeof hide === "boolean") issue.isHidden = hide;
  keep();
  return formatIssue(issue);
}

export async function uploadImages() {
  return [];
}
