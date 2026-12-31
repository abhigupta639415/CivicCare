// Real REST API client for CivicCare backend (/server)
import { normalizeUser } from "../utils/roles";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

function getToken() {
  return localStorage.getItem("civiccare_token") || "";
}

async function request(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch (err) {
    const netErr = new Error("Unable to reach the CivicCare server. Please check your connection.");
    netErr.isNetworkError = true;
    throw netErr;
  }

  let data = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    const text = await res.text();
    data = text ? { message: text } : {};
  }

  if (!res.ok) {
    // Not when someone has logged in or opened the demo since: the answer is then about an older session
    if (res.status === 401 && token === getToken()) {
      localStorage.removeItem("civiccare_token");
      localStorage.removeItem("civiccare_user");
      window.dispatchEvent(new CustomEvent("civiccare:unauthorized"));
    }
    const err = new Error(data?.error || data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data?.code;
    err.role = data?.role;
    err.details = data?.details;
    throw err;
  }

  return data;
}

export const DEPARTMENTS = [
  "Roads",
  "Sanitation",
  "Water Supply",
  "Drainage",
  "Electrical",
  "General",
];

export const CATEGORIES = [
  "Pothole / Roads",
  "Garbage / Sanitation",
  "Water Leakage",
  "Drainage",
  "Streetlight / Electrical",
  "Other",
];

// ---------------- AUTH ----------------
/** `role` is the one that was chosen, by its name on the server. An account with another role is refused. */
export async function loginApi({ email, password, role }) {
  const data = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password, role }),
  });
  return { token: data.token, user: normalizeUser(data.user) };
}

/** Any role but "citizen" needs a code. */
export async function signupApi({ name, email, password, phone = "", area = "Ranchi", role, staffCode }) {
  const data = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password, phone, area, role, staffCode }),
  });
  return { token: data.token, user: normalizeUser(data.user) };
}

export function forgotPasswordApi(email) {
  return request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
}

/** Resolves to the email address and the role of the account. */
export function resetPasswordApi(token, password) {
  return request("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) });
}

export async function getMeApi() {
  const data = await request("/auth/me");
  return normalizeUser(data.user);
}

export async function getWorkers() {
  const data = await request("/auth/workers");
  return (data.workers || []).map(normalizeUser);
}

// ---------------- STAFF CODES ----------------
export async function getStaffCodes() {
  return (await request("/staff-codes")).codes;
}

export async function createStaffCode({ role, name }) {
  return (await request("/staff-codes", { method: "POST", body: JSON.stringify({ role, name }) })).code;
}

export async function cancelStaffCode(id) {
  await request(`/staff-codes/${id}`, { method: "DELETE" });
}

// ---------------- ISSUES ----------------
function toQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "All") {
      qs.set(k, String(v));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export async function getIssues(filters = {}) {
  const data = await request(`/issues${toQuery(filters)}`);
  return data.issues || [];
}

export async function getPublicIssues(filters = {}) {
  const data = await request(`/issues/public${toQuery(filters)}`);
  return data.issues || [];
}

export async function getIssueById(id) {
  const data = await request(`/issues/${encodeURIComponent(id)}`);
  return data.issue;
}

export async function createIssue(payload) {
  const data = await request("/issues", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  // Return issue with attached metadata for UX confirmation banner
  return {
    ...data.issue,
    _classification: data.classification,
    _duplicateSuggestions: data.duplicateSuggestions || [],
  };
}

export async function updateIssueStatus(id, status, note = "", extras = {}) {
  const data = await request(`/issues/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      status,
      note,
      proofImages: extras.proofImages || [],
      proofNote: extras.proofNote || note || "",
    }),
  });
  return data.issue;
}

export async function assignIssue(id, workerId, department) {
  const data = await request(`/issues/${encodeURIComponent(id)}/assign`, {
    method: "PATCH",
    body: JSON.stringify({ workerId, department }),
  });
  return data.issue;
}

export async function toggleUpvote(id) {
  const data = await request(`/issues/${encodeURIComponent(id)}/upvote`, {
    method: "POST",
  });
  return data.issue;
}

export async function confirmResolution(id, payload = {}) {
  const data = await request(`/issues/${encodeURIComponent(id)}/confirm`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.issue;
}

export async function classifyPreview({ title = "", description = "", category = "" }) {
  return request("/issues/classify", {
    method: "POST",
    body: JSON.stringify({ title, description, category }),
  });
}

export async function checkDuplicates({ category, lat, lng, title = "", description = "" }) {
  const data = await request("/issues/check-duplicates", {
    method: "POST",
    body: JSON.stringify({ category, lat, lng, title, description }),
  });
  return data.duplicates || [];
}

export async function mergeIssues(primaryId, duplicateId) {
  const data = await request(`/issues/${encodeURIComponent(primaryId)}/merge`, {
    method: "POST",
    body: JSON.stringify({ duplicateId }),
  });
  return data.issue;
}

export async function flagIssue(id, payload = {}) {
  const data = await request(`/issues/${encodeURIComponent(id)}/flag`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return data.issue;
}

// ---------------- STATS ----------------
export async function getDashboardStats(scopeDepartment) {
  const qs = scopeDepartment ? `?department=${encodeURIComponent(scopeDepartment)}` : "";
  return request(`/stats${qs}`);
}

// ---------------- NOTIFICATIONS ----------------
export async function getNotifications() {
  const data = await request("/notifications");
  return data.notifications || [];
}

export async function markNotificationRead(id) {
  return request(`/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
}

export async function markAllNotificationsRead() {
  return request("/notifications/read-all", { method: "PATCH" });
}

// ---------------- UPLOADS & GEOCODE ----------------
export async function uploadImages(files = []) {
  if (!files.length) return [];
  const formData = new FormData();
  files.slice(0, 3).forEach((file) => formData.append("images", file));
  const data = await request("/uploads/images", {
    method: "POST",
    body: formData,
  });
  return data.urls || [];
}

export async function reverseGeocode(lat, lng) {
  return request(`/geocode/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`);
}
