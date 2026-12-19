export const ROLES = {
  CITIZEN: "citizen",
  ADMIN: "municipal_admin",
  ELECTRICIAN: "electrician",
  FIELD_WORKER: "field_worker",
};

export const CATEGORIES = [
  "Pothole / Roads",
  "Garbage / Sanitation",
  "Water Leakage",
  "Drainage",
  "Streetlight / Electrical",
  "Other",
];

export const DEPARTMENTS = [
  "Roads",
  "Sanitation",
  "Water Supply",
  "Drainage",
  "Electrical",
  "General",
];

export const PRIORITIES = ["Low", "Medium", "High", "Critical"];

export const STATUSES = ["Pending", "In Progress", "Resolved"];

export const CATEGORY_TO_DEPARTMENT = {
  "Pothole / Roads": "Roads",
  "Garbage / Sanitation": "Sanitation",
  "Water Leakage": "Water Supply",
  Drainage: "Drainage",
  "Streetlight / Electrical": "Electrical",
  Other: "General",
};

// Maps category -> default staff role for auto-routing
export const CATEGORY_TO_ROLE = {
  "Streetlight / Electrical": ROLES.ELECTRICIAN,
  "Pothole / Roads": ROLES.FIELD_WORKER,
  "Garbage / Sanitation": ROLES.FIELD_WORKER,
  "Water Leakage": ROLES.FIELD_WORKER,
  Drainage: ROLES.FIELD_WORKER,
  Other: ROLES.FIELD_WORKER,
};

// SLA window in hours per priority level
export const SLA_HOURS = {
  Critical: 24,
  High: 48,
  Medium: 96,
  Low: 168,
};

// Base priority score (upvotes add +5 each)
export const PRIORITY_BASE_SCORE = {
  Critical: 40,
  High: 30,
  Medium: 20,
  Low: 10,
};

// Approximate Ranchi ward/zone lookup helper based on coordinates or address text
export function inferWardZone({ address = "", ward = "", lat, lng } = {}) {
  if (ward) {
    const numMatch = ward.match(/\d+/);
    const num = numMatch ? Number(numMatch[0]) : 0;
    const zone = num > 0 ? (num <= 10 ? "Zone A - North" : num <= 20 ? "Zone B - Central" : "Zone C - South") : "Zone A - Central";
    return { ward, zone };
  }
  const text = String(address).toLowerCase();
  if (text.includes("lalpur")) return { ward: "Ward 12", zone: "Zone B - Central" };
  if (text.includes("morabadi")) return { ward: "Ward 6", zone: "Zone A - North" };
  if (text.includes("kanke")) return { ward: "Ward 3", zone: "Zone A - North" };
  if (text.includes("harmu")) return { ward: "Ward 8", zone: "Zone B - Central" };
  if (text.includes("doranda")) return { ward: "Ward 28", zone: "Zone C - South" };
  if (text.includes("albert ekka") || text.includes("main road")) return { ward: "Ward 14", zone: "Zone B - Central" };
  if (text.includes("hatia")) return { ward: "Ward 38", zone: "Zone C - South" };
  if (typeof lat === "number" && typeof lng === "number") {
    if (lat >= 23.39) return { ward: "Ward 5", zone: "Zone A - North" };
    if (lat <= 23.34) return { ward: "Ward 28", zone: "Zone C - South" };
    return { ward: "Ward 12", zone: "Zone B - Central" };
  }
  return { ward: "Ward 1", zone: "Zone B - Central" };
}

export function computeSlaDueDate(priority, fromDate = new Date()) {
  const hours = SLA_HOURS[priority] || SLA_HOURS.Medium;
  return new Date(new Date(fromDate).getTime() + hours * 3600 * 1000);
}
