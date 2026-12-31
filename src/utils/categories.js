// The kinds of problem CivicCare handles. Icons are plain path data (24 x 24, stroked), so React
// and the Leaflet map pins draw exactly the same shapes.

export const CATEGORY_META = {
  "Pothole / Roads": {
    slug: "pothole",
    department: "Roads",
    icon: ["M3 20h18", "M6 20l4.5-16h3L18 20", "M8.8 10h6.4", "M7.4 15h9.2"],
  },
  "Garbage / Sanitation": {
    slug: "garbage",
    department: "Sanitation",
    icon: ["M4 7h16", "M6 7l1.2 13h9.6L18 7", "M9 7V4h6v3", "M10 11v5", "M14 11v5"],
  },
  "Water Leakage": {
    slug: "water",
    department: "Water Supply",
    icon: ["M3 5h18v5H3z", "M9 10v2h6v-2", "M12 15.5c-1.4 1.8-2 2.7-2 3.6a2 2 0 0 0 4 0c0-.9-.6-1.8-2-3.6z"],
  },
  Drainage: {
    slug: "drain",
    department: "Drainage",
    icon: ["M4 4h16v7H4z", "M8 4v7", "M12 4v7", "M16 4v7", "M3 16c2 0 2-1.5 4-1.5s2 1.5 5 1.5 2-1.5 4-1.5 2 1.5 5 1.5", "M3 20.5c2 0 2-1.5 4-1.5s2 1.5 5 1.5 2-1.5 4-1.5 2 1.5 5 1.5"],
  },
  "Streetlight / Electrical": {
    slug: "light",
    department: "Electrical",
    icon: ["M6 21V8a4 4 0 0 1 4-4h5", "M3.5 21h5", "M13 7h8l-1.5-4h-5z", "M14 11l-1.5 3", "M17 11v3.5", "M20 11l1.5 3"],
  },
  Other: {
    slug: "other",
    department: "General",
    icon: ["M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21z", "M12 7v3.5", "M12 13.2v.1"],
  },
};

const FALLBACK = CATEGORY_META.Other;

export const getCategory = (category) => CATEGORY_META[category] || FALLBACK;

/** The kind with this slug, as used in links such as /citizen/report?kind=water */
export const findCategory = (slug) => Object.keys(CATEGORY_META).find((name) => CATEGORY_META[name].slug === slug) || "";

/** Urgency decides the colour of a pin; resolved work is always green. */
export const URGENCY_VAR = {
  Critical: "var(--pin-critical)",
  High: "var(--pin-high)",
  Medium: "var(--pin-medium)",
  Low: "var(--pin-low)",
};

export const urgencyColor = (issue) =>
  issue?.status === "Resolved" ? "var(--pin-fixed)" : URGENCY_VAR[issue?.priority] || URGENCY_VAR.Medium;
