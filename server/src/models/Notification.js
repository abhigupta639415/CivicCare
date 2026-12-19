import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    issue: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", default: null },
    type: {
      type: String,
      enum: ["status_change", "assigned", "reopened", "confirmed", "overdue", "info"],
      default: "status_change",
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Notification = mongoose.model("Notification", notificationSchema);
