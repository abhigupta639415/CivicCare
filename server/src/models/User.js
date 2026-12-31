import mongoose from "mongoose";
import { ROLES } from "../config/constants.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, default: null },
    resetTokenHash: { type: String, select: false, index: { sparse: true } },
    resetTokenExpires: { type: Date, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CITIZEN,
      required: true,
    },
    department: { type: String, default: null, trim: true },
    phone: { type: String, default: "", trim: true },
    ward: { type: String, default: "", trim: true },
    zone: { type: String, default: "", trim: true },
    area: { type: String, default: "Ranchi", trim: true },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    _id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    department: this.department,
    phone: this.phone,
    ward: this.ward,
    zone: this.zone,
    area: this.area || this.ward || this.zone || "Ranchi",
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model("User", userSchema);
