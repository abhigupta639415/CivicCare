import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { ROLES } from "../config/constants.js";

// Values that have appeared in this public repository, so they must never protect an account.
const PUBLIC_PASSWORDS = new Set(["civiccare-demo-2025", "change_me_for_demo_seed", "Demo@1234"]);

export const DEMO_USERS = [
  {
    name: "Riya Sharma",
    email: "citizen@civiccare.com",
    role: ROLES.CITIZEN,
    department: null,
    phone: "9876543210",
    ward: "Ward 12",
    zone: "Zone B - Central",
    area: "Lalpur, Ranchi",
  },
  {
    name: "Anil Verma",
    email: "municipal@civiccare.com",
    role: ROLES.ADMIN,
    department: "Administration",
    phone: "9876543211",
    ward: "Ward 14",
    zone: "Zone B - Central",
    area: "Ranchi Municipal HQ",
  },
  {
    name: "Suresh Kumar",
    email: "electrician@civiccare.com",
    role: ROLES.ELECTRICIAN,
    department: "Electrical",
    phone: "9876543212",
    ward: "Ward 6",
    zone: "Zone A - North",
    area: "Morabadi / Central Ranchi",
  },
  {
    name: "Manoj Yadav",
    email: "fieldworker@civiccare.com",
    role: ROLES.FIELD_WORKER,
    department: "Sanitation",
    phone: "9876543213",
    ward: "Ward 12",
    zone: "Zone B - Central",
    area: "Lalpur & Harmu, Ranchi",
  },
  {
    name: "Amit Singh",
    email: "amit@civiccare.com",
    role: ROLES.CITIZEN,
    department: null,
    phone: "9876543214",
    ward: "Ward 14",
    zone: "Zone B - Central",
    area: "Main Road, Ranchi",
  },
  {
    name: "Priya Mehta",
    email: "priya@civiccare.com",
    role: ROLES.CITIZEN,
    department: null,
    phone: "9876543215",
    ward: "Ward 8",
    zone: "Zone B - Central",
    area: "Harmu Colony, Ranchi",
  },
];

export function isDemoEmail(email) {
  return DEMO_USERS.some((user) => user.email === email.trim().toLowerCase());
}

export function getDemoPassword(value = process.env.SEED_DEMO_PASSWORD) {
  const password = value || "";
  if (password.length < 8) {
    throw new Error("Set SEED_DEMO_PASSWORD (at least 8 characters) in server/.env first.");
  }
  if (PUBLIC_PASSWORDS.has(password)) {
    throw new Error("SEED_DEMO_PASSWORD is a value published in this repository. Choose a different one.");
  }
  return password;
}

// Creates missing demo accounts and resets the password of existing ones. Touches no other data.
export async function upsertDemoUsers(password) {
  const passwordHash = await bcrypt.hash(password, 10);
  const userMap = {};
  for (const data of DEMO_USERS) {
    userMap[data.email] = await User.findOneAndUpdate(
      { email: data.email },
      { $set: { ...data, passwordHash } },
      { upsert: true, new: true }
    );
  }
  return userMap;
}
