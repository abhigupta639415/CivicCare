import crypto from "node:crypto";
import { StaffCode } from "../models/StaffCode.js";

const VALID_DAYS = 7;
const LENGTH = 8;
// Without the letters and digits that look alike: 0 and O, 1, I and L
const SIGNS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

const makeCode = () => Array.from({ length: LENGTH }, () => SIGNS[crypto.randomInt(SIGNS.length)]).join("");

/** People may type it in small letters, with or without the dash. */
const clean = (typed) => String(typed).toUpperCase().replace(/[^A-Z0-9]/g, "");

export function serializeStaffCode(doc) {
  return {
    id: doc._id.toString(),
    code: `${doc.code.slice(0, 4)}-${doc.code.slice(4)}`,
    role: doc.role,
    name: doc.name,
    createdAt: doc.createdAt,
    expiresAt: doc.expiresAt,
    usedAt: doc.usedAt,
    usedBy: doc.usedBy?.name || null,
  };
}

export function createStaffCode({ role, name, createdBy }) {
  return StaffCode.create({
    code: makeCode(),
    role,
    name,
    createdBy,
    expiresAt: new Date(Date.now() + VALID_DAYS * 24 * 60 * 60 * 1000),
  });
}

/** Takes the code, so that nobody else can use it any more. Resolves to null if it does not work for this role. */
export async function claimStaffCode(typed, role) {
  const code = clean(typed);
  if (code.length !== LENGTH) return null;
  const now = new Date();
  return StaffCode.findOneAndUpdate({ code, role, usedAt: null, expiresAt: { $gt: now } }, { $set: { usedAt: now } }, { new: true });
}

/** Writes down whose account it was used for or, without a user, makes it work again. */
export async function settleStaffCode(claimed, user) {
  await StaffCode.updateOne({ _id: claimed._id }, { $set: user ? { usedBy: user._id } : { usedAt: null } });
}
