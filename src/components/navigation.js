import { ClipboardCheck, ClipboardList, Gauge, House, ListChecks, Map, Send, TriangleAlert } from "lucide-react";

// `isReport` marks the citizen's main action: a yellow button in the header, a raised stone in the tab bar.
export const NAV = {
  citizen: [
    { to: "/citizen", key: "nav.dashboard", icon: House, end: true },
    { to: "/citizen/complaints", key: "nav.myComplaints", icon: ClipboardList },
    { to: "/citizen/report", key: "nav.reportIssue", short: "nav.reportShort", icon: TriangleAlert, isReport: true },
    { to: "/citizen/map", key: "nav.publicMap", icon: Map },
  ],
  municipal: [
    { to: "/municipal", key: "nav.overview", icon: Gauge, end: true },
    { to: "/municipal/issues", key: "nav.allComplaints", icon: ClipboardList },
    { to: "/municipal/assign", key: "nav.assignDepartments", icon: Send },
    { to: "/municipal/map", key: "nav.heatmap", icon: Map },
  ],
  electrician: [
    { to: "/electrician", key: "nav.myTasks", icon: ListChecks, end: true },
    { to: "/electrician/completed", key: "nav.completedJobs", icon: ClipboardCheck },
  ],
  fieldworker: [
    { to: "/fieldworker", key: "nav.myTasks", icon: ListChecks, end: true },
    { to: "/fieldworker/completed", key: "nav.completedJobs", icon: ClipboardCheck },
  ],
};

export const PUBLIC_NAV = [
  { to: "/map", key: "nav.publicMap" },
  { to: "/about", key: "footer.about" },
  { to: "/help", key: "footer.help" },
];
