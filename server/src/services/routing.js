import { Issue } from "../models/Issue.js";
import { User } from "../models/User.js";
import { isDemoEmail } from "./demoUsers.js";

/**
 * Chooses who gets a new complaint: someone with the right role, from the same zone if there is
 * anyone, and of those the one with the fewest open complaints. Demo accounts only get work while
 * there is nobody else. Resolves to null when there is no worker at all.
 */
export async function pickWorker({ role, zone }) {
  const everyone = await User.find({ role }).sort({ createdAt: 1 });
  const people = everyone.filter((worker) => !isDemoEmail(worker.email));
  const candidates = people.length ? people : everyone;
  const nearby = candidates.filter((worker) => worker.zone && worker.zone === zone);
  const pool = nearby.length ? nearby : candidates;
  if (pool.length < 2) return pool[0] || null;

  const counts = await Issue.aggregate([
    { $match: { assignedTo: { $in: pool.map((worker) => worker._id) }, status: { $ne: "Resolved" }, isHidden: { $ne: true } } },
    { $group: { _id: "$assignedTo", open: { $sum: 1 } } },
  ]);
  const open = new Map(counts.map((entry) => [String(entry._id), entry.open]));
  const load = (worker) => open.get(String(worker._id)) || 0;
  return pool.reduce((best, worker) => (load(worker) < load(best) ? worker : best));
}
