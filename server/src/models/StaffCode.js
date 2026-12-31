import mongoose from "mongoose";
import { ROLES } from "../config/constants.js";

/** Lets one electrician or field worker create an account. A municipal officer makes it and hands it over. */
const staffCodeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    role: { type: String, enum: [ROLES.ELECTRICIAN, ROLES.FIELD_WORKER], required: true },
    // Who it is meant for, as the officer wrote it down
    name: { type: String, default: "", trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
    usedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export const StaffCode = mongoose.model("StaffCode", staffCodeSchema);
