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

/** Staff first choose their role on this page, then log in on the page of that role. */
export const ORGANISATION_PATH = "/login/organisation";

export const SIGN_IN_PATH = {
  citizen: "/login",
  municipal: `${ORGANISATION_PATH}/municipal`,
  electrician: `${ORGANISATION_PATH}/electrician`,
  fieldworker: `${ORGANISATION_PATH}/fieldworker`,
};

export const STAFF_ROLES = ["municipal", "electrician", "fieldworker"];

/** The names the server uses for the roles. */
export const SERVER_ROLE = { citizen: "citizen", municipal: "municipal_admin", electrician: "electrician", fieldworker: "field_worker" };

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
