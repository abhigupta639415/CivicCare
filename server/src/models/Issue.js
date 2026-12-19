import mongoose from "mongoose";
import { CATEGORIES, DEPARTMENTS, PRIORITIES, STATUSES } from "../config/constants.js";

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    by: { type: String, default: "System" },
    byUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    note: { type: String, default: "" },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    issueCode: { type: String, unique: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES, required: true, default: "Other" },
    priority: { type: String, enum: PRIORITIES, required: true, default: "Medium" },
    priorityReason: { type: String, default: "" },
    priorityScore: { type: Number, default: 20, index: true },
    status: { type: String, enum: STATUSES, default: "Pending", index: true },
    location: {
      lat: { type: Number, default: 23.3441 },
      lng: { type: Number, default: 85.3096 },
      address: { type: String, default: "" },
      ward: { type: String, default: "" },
      zone: { type: String, default: "" },
    },
    geo: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [85.3096, 23.3441] }, // [lng, lat]
    },
    images: { type: [String], default: [] },
    voiceNoteText: { type: String, default: "" },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    department: { type: String, enum: DEPARTMENTS, default: "General", index: true },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", default: null },
    mergedFrom: [{ type: mongoose.Schema.Types.ObjectId, ref: "Issue" }],
    slaDueAt: { type: Date, index: true },
    timeline: { type: [timelineEntrySchema], default: [] },
    resolutionProof: {
      images: { type: [String], default: [] },
      note: { type: String, default: "" },
      resolvedAt: { type: Date, default: null },
    },
    citizenConfirmation: {
      confirmed: { type: Boolean, default: false },
      reopened: { type: Boolean, default: false },
      feedback: { type: String, default: "" },
      rating: { type: Number, min: 1, max: 5, default: null },
      respondedAt: { type: Date, default: null },
    },
    isFlagged: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false, index: true },
    flagReason: { type: String, default: "" },
    flaggedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

issueSchema.index({ geo: "2dsphere" });
issueSchema.index({ category: 1, status: 1, isHidden: 1 });

issueSchema.pre("save", function syncGeo(next) {
  if (this.location && typeof this.location.lng === "number" && typeof this.location.lat === "number") {
    this.geo = {
      type: "Point",
      coordinates: [this.location.lng, this.location.lat],
    };
  }
  if (!this.issueCode) {
    this.issueCode = `CC-${Math.floor(100000 + Math.random() * 900000)}`;
  }
  next();
});

export function serializeIssue(doc) {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const reporterObj = obj.reporter && typeof obj.reporter === "object" ? obj.reporter : null;
  const assignedObj = obj.assignedTo && typeof obj.assignedTo === "object" ? obj.assignedTo : null;
  const now = Date.now();
  const isOverdue = obj.status !== "Resolved" && obj.slaDueAt && new Date(obj.slaDueAt).getTime() < now;

  return {
    id: obj.issueCode || String(obj._id),
    _id: String(obj._id),
    issueCode: obj.issueCode,
    title: obj.title,
    description: obj.description,
    category: obj.category,
    priority: obj.priority,
    priorityReason: obj.priorityReason || "",
    priorityScore: obj.priorityScore || 0,
    status: obj.status,
    location: obj.location || {},
    locationText: obj.location?.address || "",
    lat: obj.location?.lat,
    lng: obj.location?.lng,
    images: obj.images || [],
    image: obj.images?.[0] || "",
    voiceNoteText: obj.voiceNoteText || "",
    reporterId: reporterObj ? String(reporterObj._id) : obj.reporter ? String(obj.reporter) : null,
    reportedBy: reporterObj ? reporterObj.name : "Citizen",
    reporterEmail: reporterObj ? reporterObj.email : undefined,
    assignedToId: assignedObj ? String(assignedObj._id) : obj.assignedTo ? String(obj.assignedTo) : null,
    assignedTo: assignedObj ? assignedObj.name : null,
    assignedToRole: assignedObj ? assignedObj.role : null,
    department: obj.department,
    upvotes: (obj.upvotes || []).map((u) => String(u._id || u)),
    upvoteCount: (obj.upvotes || []).length,
    duplicateOf: obj.duplicateOf ? String(obj.duplicateOf) : null,
    mergedFrom: (obj.mergedFrom || []).map((m) => String(m)),
    slaDueAt: obj.slaDueAt,
    isOverdue: Boolean(isOverdue),
    timeline: (obj.timeline || []).map((t) => ({
      status: t.status,
      by: t.by || "System",
      note: t.note || "",
      at: t.at,
    })),
    resolutionProof: obj.resolutionProof || { images: [], note: "", resolvedAt: null },
    citizenConfirmation: obj.citizenConfirmation || { confirmed: false, reopened: false, feedback: "", rating: null },
    isFlagged: Boolean(obj.isFlagged),
    isHidden: Boolean(obj.isHidden),
    flagReason: obj.flagReason || "",
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

export const Issue = mongoose.model("Issue", issueSchema);
