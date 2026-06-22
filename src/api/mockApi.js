// ---------------------------------------------------------------
// CivicCare Mock API
// Simulates a real backend (REST-like) using in-memory data +
// artificial network delay. Swap this file for real fetch/axios
// calls to a real backend later — the function signatures are
// already shaped like a real API client.
// ---------------------------------------------------------------

const DELAY = 500;

const delay = (ms = DELAY) => new Promise((res) => setTimeout(res, ms));

const CATEGORY_DEPARTMENT = {
  Pothole: "Roads",
  Garbage: "Sanitation",
  "Water Leakage": "Water Supply",
  Streetlight: "Electrical",
  Drainage: "Sanitation",
  "Illegal Construction": "Town Planning",
};

let users = [
  { id: "u1", name: "Riya Sharma", email: "citizen@civiccare.com", password: "1234", role: "citizen", area: "Sector 12" },
  { id: "u2", name: "Anil Verma", email: "municipal@civiccare.com", password: "1234", role: "municipal", area: "Zone A" },
  { id: "u3", name: "Suresh Kumar", email: "electrician@civiccare.com", password: "1234", role: "electrician", area: "Zone A" },
  { id: "u4", name: "Manoj Yadav", email: "fieldworker@civiccare.com", password: "1234", role: "fieldworker", area: "Zone A" },
];

let issues = [
  {
    id: "ISS-1001",
    title: "Large pothole near bus stop",
    category: "Pothole",
    department: "Roads",
    description: "Deep pothole causing two-wheeler accidents near Sector 12 bus stand.",
    location: "Sector 12, Main Road",
    lat: 28.6139,
    lng: 77.209,
    reportedBy: "Riya Sharma",
    reporterId: "u1",
    status: "Pending",
    priority: "High",
    assignedTo: null,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(6),
    image: "https://images.unsplash.com/photo-1604871000636-074fa5117945?w=600&q=60",
    timeline: [{ status: "Pending", note: "Issue reported by citizen", at: daysAgo(6) }],
  },
  {
    id: "ISS-1002",
    title: "Garbage not collected for a week",
    category: "Garbage",
    department: "Sanitation",
    description: "Garbage bin overflowing, not collected since last Monday.",
    location: "Green Park Colony",
    lat: 28.5631,
    lng: 77.207,
    reportedBy: "Riya Sharma",
    reporterId: "u1",
    status: "In Progress",
    priority: "Medium",
    assignedTo: "Manoj Yadav",
    createdAt: daysAgo(4),
    updatedAt: daysAgo(1),
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600&q=60",
    timeline: [
      { status: "Pending", note: "Issue reported by citizen", at: daysAgo(4) },
      { status: "In Progress", note: "Assigned to field worker Manoj Yadav", at: daysAgo(1) },
    ],
  },
  {
    id: "ISS-1003",
    title: "Streetlight not working",
    category: "Streetlight",
    department: "Electrical",
    description: "Streetlight pole #45 has been dark for 10 days, unsafe at night.",
    location: "MG Road, near Park",
    lat: 28.6448,
    lng: 77.2167,
    reportedBy: "Amit Singh",
    reporterId: "u1",
    status: "Assigned",
    priority: "High",
    assignedTo: "Suresh Kumar",
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
    image: "https://images.unsplash.com/photo-1542401886-65d6c61db217?w=600&q=60",
    timeline: [
      { status: "Pending", note: "Issue reported by citizen", at: daysAgo(3) },
      { status: "Assigned", note: "Assigned to electrician Suresh Kumar", at: daysAgo(2) },
    ],
  },
  {
    id: "ISS-1004",
    title: "Water pipe leakage flooding street",
    category: "Water Leakage",
    department: "Water Supply",
    description: "Major leakage from underground pipe, water wasted continuously.",
    location: "Lajpat Nagar, Block C",
    lat: 28.5677,
    lng: 77.2433,
    reportedBy: "Priya Mehta",
    reporterId: "u1",
    status: "Resolved",
    priority: "High",
    assignedTo: "Manoj Yadav",
    createdAt: daysAgo(10),
    updatedAt: daysAgo(7),
    image: "https://images.unsplash.com/photo-1591926092569-e0f0c1660c4f?w=600&q=60",
    timeline: [
      { status: "Pending", note: "Issue reported by citizen", at: daysAgo(10) },
      { status: "In Progress", note: "Field worker dispatched", at: daysAgo(9) },
      { status: "Resolved", note: "Pipe repaired and leakage stopped", at: daysAgo(7) },
    ],
  },
  {
    id: "ISS-1005",
    title: "Blocked drainage causing waterlogging",
    category: "Drainage",
    department: "Sanitation",
    description: "Drain blocked with debris, water logging on the road after rain.",
    location: "Sector 9, Near Market",
    lat: 28.601,
    lng: 77.213,
    reportedBy: "Riya Sharma",
    reporterId: "u1",
    status: "Pending",
    priority: "Medium",
    assignedTo: null,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
    image: "https://images.unsplash.com/photo-1620121478247-ec786b9be2fa?w=600&q=60",
    timeline: [{ status: "Pending", note: "Issue reported by citizen", at: daysAgo(2) }],
  },
  {
    id: "ISS-1006",
    title: "Damaged streetlight pole leaning",
    category: "Streetlight",
    department: "Electrical",
    description: "Pole is leaning dangerously after a storm, risk of falling.",
    location: "Civil Lines, Near School",
    lat: 28.6692,
    lng: 77.2265,
    reportedBy: "Amit Singh",
    reporterId: "u1",
    status: "In Progress",
    priority: "High",
    assignedTo: "Suresh Kumar",
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    image: "https://images.unsplash.com/photo-1473445730015-841f29a9490b?w=600&q=60",
    timeline: [
      { status: "Pending", note: "Issue reported by citizen", at: daysAgo(1) },
      { status: "In Progress", note: "Electrician en route", at: daysAgo(1) },
    ],
  },
];

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function uid(prefix = "ISS") {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// ---------------- AUTH ----------------
export async function loginApi(email, password) {
  await delay();
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) throw new Error("Invalid email or password");
  const { password: _pw, ...safeUser } = user;
  return safeUser;
}

export async function signupApi({ name, email, password }) {
  await delay();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("An account with this email already exists");
  }
  const newUser = { id: `u${users.length + 1}`, name, email, password, role: "citizen", area: "Sector 12" };
  users.push(newUser);
  const { password: _pw, ...safeUser } = newUser;
  return safeUser;
}

// ---------------- ISSUES ----------------
export async function getIssues(filters = {}) {
  await delay();
  let result = [...issues];
  if (filters.reporterId) result = result.filter((i) => i.reporterId === filters.reporterId);
  if (filters.department) result = result.filter((i) => i.department === filters.department);
  if (filters.assignedTo) result = result.filter((i) => i.assignedTo === filters.assignedTo);
  if (filters.status) result = result.filter((i) => i.status === filters.status);
  return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getIssueById(id) {
  await delay(300);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("Issue not found");
  return issue;
}

export async function createIssue(payload) {
  await delay(700);
  const department = CATEGORY_DEPARTMENT[payload.category] || "General";
  const newIssue = {
    id: uid(),
    ...payload,
    department,
    status: "Pending",
    priority: payload.priority || "Medium",
    assignedTo: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    timeline: [{ status: "Pending", note: "Issue reported by citizen", at: new Date().toISOString() }],
  };
  issues.unshift(newIssue);
  return newIssue;
}

export async function updateIssueStatus(id, status, note, assignedTo) {
  await delay(400);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("Issue not found");
  issue.status = status;
  issue.updatedAt = new Date().toISOString();
  if (assignedTo !== undefined) issue.assignedTo = assignedTo;
  issue.timeline.push({ status, note: note || `Status updated to ${status}`, at: issue.updatedAt });
  return issue;
}

export async function assignIssue(id, workerName) {
  await delay(400);
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error("Issue not found");
  issue.assignedTo = workerName;
  issue.status = "Assigned";
  issue.updatedAt = new Date().toISOString();
  issue.timeline.push({ status: "Assigned", note: `Assigned to ${workerName}`, at: issue.updatedAt });
  return issue;
}

// ---------------- WORKERS / DEPARTMENTS ----------------
export async function getWorkers() {
  await delay(300);
  return users.filter((u) => u.role === "electrician" || u.role === "fieldworker");
}

export const DEPARTMENTS = ["Roads", "Sanitation", "Water Supply", "Electrical", "Town Planning", "General"];
export const CATEGORIES = Object.keys(CATEGORY_DEPARTMENT);

// ---------------- STATS ----------------
export async function getDashboardStats(scopeDepartment) {
  await delay(300);
  const scoped = scopeDepartment ? issues.filter((i) => i.department === scopeDepartment) : issues;
  const total = scoped.length;
  const pending = scoped.filter((i) => i.status === "Pending").length;
  const inProgress = scoped.filter((i) => i.status === "In Progress" || i.status === "Assigned").length;
  const resolved = scoped.filter((i) => i.status === "Resolved").length;

  const byCategory = {};
  scoped.forEach((i) => {
    byCategory[i.category] = (byCategory[i.category] || 0) + 1;
  });

  const byDepartment = {};
  issues.forEach((i) => {
    byDepartment[i.department] = (byDepartment[i.department] || 0) + 1;
  });

  return {
    total,
    pending,
    inProgress,
    resolved,
    categoryChart: Object.entries(byCategory).map(([name, value]) => ({ name, value })),
    departmentChart: Object.entries(byDepartment).map(([name, value]) => ({ name, value })),
  };
}
