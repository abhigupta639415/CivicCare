import { ClipboardCheck, ClipboardList, FilePlus2, House, LayoutDashboard, ListChecks, Map, UserPlus } from "lucide-react";
import { SIGN_IN_PATH } from "../utils/roles";

export const REPORT_PATH = "/citizen/report";

export const NAV = {
  citizen: [
    { to: "/citizen", key: "nav.dashboard", icon: House, end: true },
    { to: REPORT_PATH, key: "nav.reportIssue", short: "nav.reportShort", icon: FilePlus2 },
    { to: "/citizen/complaints", key: "nav.myComplaints", icon: ClipboardList },
    { to: "/citizen/map", key: "nav.publicMap", icon: Map },
  ],
  municipal: [
    { to: "/municipal", key: "nav.overview", icon: LayoutDashboard, end: true },
    { to: "/municipal/issues", key: "nav.allComplaints", icon: ClipboardList },
    { to: "/municipal/assign", key: "nav.assignDepartments", short: "nav.assignShort", icon: UserPlus },
    { to: "/municipal/map", key: "nav.heatmap", short: "nav.heatmapShort", icon: Map },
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

export const INFO_NAV = [
  { to: "/about", key: "footer.about" },
  { to: "/help", key: "footer.help" },
];

export const LOGIN_NAV = Object.entries(SIGN_IN_PATH).map(([portal, to]) => ({ to, key: `login.${portal}.title` }));

export const PUBLIC_NAV = [{ to: "/", key: "nav.home", end: true }, { to: "/map", key: "nav.publicMap" }, ...INFO_NAV];
