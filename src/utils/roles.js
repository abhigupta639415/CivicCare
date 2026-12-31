// Maps backend canonical roles to frontend route slugs and labels.
export const ROLE_TO_ROUTE = {
  citizen: "/citizen",
  municipal_admin: "/municipal",
  municipal: "/municipal",
  electrician: "/electrician",
  field_worker: "/fieldworker",
  fieldworker: "/fieldworker",
};

export const ROLE_TO_KEY = {
  citizen: "citizen",
  municipal_admin: "municipal",
  municipal: "municipal",
  electrician: "electrician",
  field_worker: "fieldworker",
  fieldworker: "fieldworker",
};

export const ROLE_LABELS = {
  citizen: "Citizen",
  municipal: "Municipal Admin",
  municipal_admin: "Municipal Admin",
  electrician: "Electrician",
  fieldworker: "Field Worker",
  field_worker: "Field Worker",
};

export function normalizeRoleKey(role) {
  return ROLE_TO_KEY[role] || "citizen";
}

export function getRoleHome(role) {
  return ROLE_TO_ROUTE[role] || "/citizen";
}

/** Citizens and the municipal organisation have a sign-in page and a dashboard of their own. */
export const SIGN_IN_PATH = { citizen: "/login", organisation: "/login/organisation" };

export function getPortal(role) {
  return normalizeRoleKey(role) === "citizen" ? "citizen" : "organisation";
}

export function normalizeUser(user) {
  if (!user) return null;
  const canonicalRole = user.role;
  const role = normalizeRoleKey(user.role);
  return {
    ...user,
    id: user.id || user._id,
    canonicalRole,
    role,
    area: user.area || user.ward || user.zone || user.department || "Ranchi",
  };
}
