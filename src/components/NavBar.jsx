import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_BY_ROLE = {
  citizen: [
    { to: "/citizen", key: "nav.dashboard" },
    { to: "/citizen/report", key: "nav.reportIssue" },
    { to: "/citizen/complaints", key: "nav.myComplaints" },
    { to: "/citizen/map", key: "nav.publicMap" },
  ],
  municipal: [
    { to: "/municipal", key: "nav.overview" },
    { to: "/municipal/issues", key: "nav.allComplaints" },
    { to: "/municipal/assign", key: "nav.assignDepartments" },
    { to: "/municipal/map", key: "nav.heatmap" },
  ],
  electrician: [
    { to: "/electrician", key: "nav.myTasks" },
    { to: "/electrician/completed", key: "nav.completedJobs" },
  ],
  fieldworker: [
    { to: "/fieldworker", key: "nav.myTasks" },
    { to: "/fieldworker/completed", key: "nav.completedJobs" },
  ],
};

const PUBLIC_NAV = [
  { to: "/login", key: "signIn" },
  { to: "/map", key: "nav.publicMap" },
  { to: "/about", key: "footer.about" },
  { to: "/help", key: "footer.help" },
];

export default function NavBar() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const items = user ? NAV_BY_ROLE[user.role] || [] : PUBLIC_NAV;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <nav className="portal-navbar" aria-label="Primary navigation">
      <div className="portal-container navbar-inner">
        <button
          type="button"
          className="nav-hamburger"
          aria-expanded={open}
          aria-controls="primary-nav-list"
          aria-label={t("common.menu")}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.75} aria-hidden="true" />}
          <span>Menu</span>
        </button>

        <ul id="primary-nav-list" className={`nav-list ${open ? "is-open" : ""}`}>
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={user ? item.to === `/${user.role}` : item.to === "/login"}
                className={({ isActive }) => `portal-nav-link ${isActive ? "active" : ""}`}
                onClick={() => setOpen(false)}
              >
                {t(item.key)}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
