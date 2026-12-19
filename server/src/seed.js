import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { Issue } from "./models/Issue.js";
import { Notification } from "./models/Notification.js";
import { ROLES, computeSlaDueDate } from "./config/constants.js";

dotenv.config();

// Password comes ONLY from env (or a safe local dev prompt value — never shipped in frontend code).
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "civiccare-demo-2025";

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

async function seed() {
  await connectDB();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const userSeeds = [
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

  const userMap = {};
  for (const data of userSeeds) {
    const user = await User.findOneAndUpdate(
      { email: data.email },
      { $set: { ...data, passwordHash } },
      { upsert: true, new: true }
    );
    userMap[data.email] = user;
  }

  // Clear and re-seed issues and notifications idempotently
  await Issue.deleteMany({});
  await Notification.deleteMany({});

  const citizen = userMap["citizen@civiccare.com"];
  const amit = userMap["amit@civiccare.com"];
  const priya = userMap["priya@civiccare.com"];
  const admin = userMap["municipal@civiccare.com"];
  const electrician = userMap["electrician@civiccare.com"];
  const fieldWorker = userMap["fieldworker@civiccare.com"];

  const issueSeeds = [
    {
      issueCode: "CC-202501",
      title: "Deep pothole near Albert Ekka Chowk bus stop",
      description: "Large pothole causing two-wheeler skids near Albert Ekka Chowk during peak traffic hours.",
      category: "Pothole / Roads",
      priority: "High",
      priorityReason: "Safety hazard near busy chowk",
      priorityScore: 35,
      status: "Pending",
      department: "Roads",
      location: { lat: 23.3701, lng: 85.3256, address: "Albert Ekka Chowk, Main Road, Ranchi", ward: "Ward 14", zone: "Zone B - Central" },
      images: ["https://images.unsplash.com/photo-1604871000636-074fa5117945?w=800&q=70"],
      reporter: citizen._id,
      assignedTo: null,
      upvotes: [amit._id],
      createdAt: daysAgo(5),
      slaDueAt: computeSlaDueDate("High", daysAgo(5)), // Intentionally overdue for demo
      timeline: [{ status: "Pending", by: citizen.name, byUser: citizen._id, note: "Issue reported by citizen", at: daysAgo(5) }],
    },
    {
      issueCode: "CC-202502",
      title: "Garbage bin overflowing near Lalpur Chowk",
      description: "Garbage has not been collected for 5 days; strong odour affecting pedestrians and shops.",
      category: "Garbage / Sanitation",
      priority: "Medium",
      priorityReason: "Routine sanitation backlog",
      priorityScore: 30,
      status: "In Progress",
      department: "Sanitation",
      location: { lat: 23.3728, lng: 85.3358, address: "Lalpur Chowk, Circular Road, Ranchi", ward: "Ward 12", zone: "Zone B - Central" },
      images: ["https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&q=70"],
      reporter: citizen._id,
      assignedTo: fieldWorker._id,
      upvotes: [amit._id, priya._id],
      createdAt: daysAgo(3),
      slaDueAt: computeSlaDueDate("Medium", daysAgo(3)),
      timeline: [
        { status: "Pending", by: citizen.name, byUser: citizen._id, note: "Issue reported by citizen", at: daysAgo(3) },
        { status: "In Progress", by: admin.name, byUser: admin._id, note: `Assigned to ${fieldWorker.name}`, at: daysAgo(1) },
      ],
    },
    {
      issueCode: "CC-202503",
      title: "Streetlights dark along Morabadi Ground east lane",
      description: "Three consecutive LED streetlights are non-functional, making the lane unsafe after sunset.",
      category: "Streetlight / Electrical",
      priority: "High",
      priorityReason: "Public safety concern at night",
      priorityScore: 30,
      status: "In Progress",
      department: "Electrical",
      location: { lat: 23.3945, lng: 85.3312, address: "Morabadi Ground East Lane, Ranchi", ward: "Ward 6", zone: "Zone A - North" },
      images: ["https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=70"],
      reporter: amit._id,
      assignedTo: electrician._id,
      upvotes: [],
      createdAt: daysAgo(2),
      slaDueAt: computeSlaDueDate("High", daysAgo(2)),
      timeline: [
        { status: "Pending", by: amit.name, byUser: amit._id, note: "Issue reported by citizen", at: daysAgo(2) },
        { status: "In Progress", by: admin.name, byUser: admin._id, note: `Assigned to ${electrician.name}`, at: daysAgo(1) },
      ],
    },
    {
      issueCode: "CC-202504",
      title: "Water main pipe leakage at Harmu Housing Colony",
      description: "Major leakage from underground supply pipe flooding nearby lanes and wasting clean water.",
      category: "Water Leakage",
      priority: "Critical",
      priorityReason: "Major water main break risks flooding and supply outage",
      priorityScore: 45,
      status: "Resolved",
      department: "Water Supply",
      location: { lat: 23.3565, lng: 85.3016, address: "Harmu Housing Colony, Block C, Ranchi", ward: "Ward 8", zone: "Zone B - Central" },
      images: ["https://images.unsplash.com/photo-1591926092569-e0f0c1660c4f?w=800&q=70"],
      reporter: priya._id,
      assignedTo: fieldWorker._id,
      upvotes: [citizen._id],
      createdAt: daysAgo(8),
      slaDueAt: computeSlaDueDate("Critical", daysAgo(8)),
      resolutionProof: {
        images: ["https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=70"],
        note: "Damaged joint replaced and pressure tested.",
        resolvedAt: daysAgo(6),
      },
      citizenConfirmation: {
        confirmed: true,
        reopened: false,
        feedback: "Fixed quickly, clean work!",
        rating: 5,
        respondedAt: daysAgo(5),
      },
      timeline: [
        { status: "Pending", by: priya.name, byUser: priya._id, note: "Issue reported by citizen", at: daysAgo(8) },
        { status: "In Progress", by: fieldWorker.name, byUser: fieldWorker._id, note: "Repair crew dispatched", at: daysAgo(7) },
        { status: "Resolved", by: fieldWorker.name, byUser: fieldWorker._id, note: "Pipe repaired and leakage stopped", at: daysAgo(6) },
        { status: "Resolved", by: priya.name, byUser: priya._id, note: "Citizen confirmed resolution (5/5 stars)", at: daysAgo(5) },
      ],
    },
    {
      issueCode: "CC-202505",
      title: "Blocked drainage causing waterlogging at Kanke Road",
      description: "Stormwater drain choked with plastic debris, severe waterlogging after rainfall.",
      category: "Drainage",
      priority: "Medium",
      priorityReason: "Drainage blockage affecting traffic",
      priorityScore: 20,
      status: "Pending",
      department: "Drainage",
      location: { lat: 23.4018, lng: 85.3189, address: "Kanke Road, Near Rock Garden, Ranchi", ward: "Ward 3", zone: "Zone A - North" },
      images: ["https://images.unsplash.com/photo-1620121478247-ec786b9be2fa?w=800&q=70"],
      reporter: citizen._id,
      assignedTo: null,
      upvotes: [],
      createdAt: daysAgo(1),
      slaDueAt: computeSlaDueDate("Medium", daysAgo(1)),
      timeline: [{ status: "Pending", by: citizen.name, byUser: citizen._id, note: "Issue reported by citizen", at: daysAgo(1) }],
    },
    {
      issueCode: "CC-202506",
      title: "Open live wire dangling near Doranda School",
      description: "Storm-damaged pole with exposed live wire posing severe electrocution hazard near school gate.",
      category: "Streetlight / Electrical",
      priority: "Critical",
      priorityReason: "Live electrical hazard requires urgent intervention",
      priorityScore: 55,
      status: "In Progress",
      department: "Electrical",
      location: { lat: 23.3382, lng: 85.3247, address: "Doranda Main Road, Near School, Ranchi", ward: "Ward 28", zone: "Zone C - South" },
      images: ["https://images.unsplash.com/photo-1473445730015-841f29a9490b?w=800&q=70"],
      reporter: amit._id,
      assignedTo: electrician._id,
      upvotes: [citizen._id, priya._id, admin._id],
      createdAt: daysAgo(2),
      slaDueAt: computeSlaDueDate("Critical", daysAgo(2)), // Overdue critical alert
      timeline: [
        { status: "Pending", by: amit.name, byUser: amit._id, note: "Issue reported by citizen", at: daysAgo(2) },
        { status: "In Progress", by: electrician.name, byUser: electrician._id, note: "Emergency isolation team dispatched", at: daysAgo(1) },
      ],
    },
    {
      issueCode: "CC-202507",
      title: "Open manhole near Ranchi Railway Station road",
      description: "Uncovered manhole right on the footpath creating extreme hazard for commuters at night.",
      category: "Drainage",
      priority: "Critical",
      priorityReason: "Open manhole poses an immediate life-safety hazard",
      priorityScore: 50,
      status: "Pending",
      department: "Drainage",
      location: { lat: 23.3519, lng: 85.3211, address: "Station Road, Near Ranchi Junction, Ranchi", ward: "Ward 22", zone: "Zone C - South" },
      images: ["https://images.unsplash.com/photo-1620121478247-ec786b9be2fa?w=800&q=70"],
      reporter: priya._id,
      assignedTo: null,
      upvotes: [citizen._id, amit._id],
      createdAt: daysAgo(1),
      slaDueAt: computeSlaDueDate("Critical", daysAgo(1)),
      timeline: [{ status: "Pending", by: priya.name, byUser: priya._id, note: "Issue reported by citizen", at: daysAgo(1) }],
    },
    {
      issueCode: "CC-202508",
      title: "Streetlight repaired near Bariatu Road",
      description: "Flickering streetlight pole near hospital entrance replaced and verified.",
      category: "Streetlight / Electrical",
      priority: "High",
      priorityReason: "Public safety concern near hospital",
      priorityScore: 30,
      status: "Resolved",
      department: "Electrical",
      location: { lat: 23.3891, lng: 85.3512, address: "Bariatu Road, Near RIMS Gate, Ranchi", ward: "Ward 9", zone: "Zone A - North" },
      images: ["https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=70"],
      reporter: citizen._id,
      assignedTo: electrician._id,
      upvotes: [],
      createdAt: daysAgo(7),
      slaDueAt: computeSlaDueDate("High", daysAgo(7)),
      resolutionProof: {
        images: ["https://images.unsplash.com/photo-1473445730015-841f29a9490b?w=800&q=70"],
        note: "Replaced faulty ballast and LED luminaire.",
        resolvedAt: daysAgo(5),
      },
      citizenConfirmation: {
        confirmed: false,
        reopened: false,
        feedback: "",
        rating: null,
      },
      timeline: [
        { status: "Pending", by: citizen.name, byUser: citizen._id, note: "Issue reported by citizen", at: daysAgo(7) },
        { status: "In Progress", by: electrician.name, byUser: electrician._id, note: "Inspection completed", at: daysAgo(6) },
        { status: "Resolved", by: electrician.name, byUser: electrician._id, note: "Streetlight restored and tested", at: daysAgo(5) },
      ],
    },
  ];

  const createdIssues = await Issue.insertMany(issueSeeds);

  await Notification.insertMany([
    {
      user: citizen._id,
      issue: createdIssues[1]._id,
      type: "status_change",
      title: "Update on CC-202502: In Progress",
      message: `Manoj Yadav is working on "${createdIssues[1].title}".`,
      read: false,
    },
    {
      user: citizen._id,
      issue: createdIssues[7]._id,
      type: "status_change",
      title: "Issue resolved: CC-202508",
      message: "Please review the after photo and confirm resolution.",
      read: false,
    },
  ]);

  console.log(`[seed] Seeded ${userSeeds.length} users and ${createdIssues.length} Ranchi issues.`);
  console.log(`[seed] Demo accounts password set via SEED_DEMO_PASSWORD (default local value applied).`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
