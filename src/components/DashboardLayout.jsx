import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { createIssue } from "../api";
import NotificationBell from "./NotificationBell";
import LanguageSwitcher from "./LanguageSwitcher";
import { flushOfflineQueue, getOfflineQueue } from "../utils/offlineQueue";

const NAV_BY_ROLE = {
  citizen: [
    { to: "/citizen", key: "nav.dashboard", icon: "🏠" },
    { to: "/citizen/report", key: "nav.reportIssue", icon: "📝" },
    { to: "/citizen/complaints", key: "nav.myComplaints", icon: "📋" },
    { to: "/citizen/map", key: "nav.publicMap", icon: "🗺️" },
  ],
  municipal: [
    { to: "/municipal", key: "nav.overview", icon: "📊" },
    { to: "/municipal/issues", key: "nav.allComplaints", icon: "📋" },
    { to: "/municipal/assign", key: "nav.assignDepartments", icon: "🧭" },
    { to: "/municipal/map", key: "nav.heatmap", icon: "🔥" },
  ],
  electrician: [
    { to: "/electrician", key: "nav.myTasks", icon: "⚡" },
    { to: "/electrician/completed", key: "nav.completedJobs", icon: "✅" },
  ],
  fieldworker: [
    { to: "/fieldworker", key: "nav.myTasks", icon: "🛠️" },
    { to: "/fieldworker/completed", key: "nav.completedJobs", icon: "✅" },
  ],
};

export default function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const navItems = NAV_BY_ROLE[user.role] || [];

  const [menuOpen, setMenuOpen] = useState(false);
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [queueCount, setQueueCount] = useState(() => getOfflineQueue().length);
  const [syncMsg, setSyncMsg] = useState("");

  async function syncQueue() {
    if (!navigator.onLine) return;
    const res = await flushOfflineQueue(createIssue);
    setQueueCount(res.remaining);
    if (res.synced > 0) {
      setSyncMsg(`Synced ${res.synced} offline report(s).`);
      setTimeout(() => setSyncMsg(""), 4000);
    }
  }

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      syncQueue();
    };
    const onOffline = () => setOnline(false);
    const onQueue = (e) => setQueueCount(e.detail ?? getOfflineQueue().length);
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("civiccare:queue-updated", onQueue);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("civiccare:queue-updated", onQueue);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      {menuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${menuOpen ? "open" : ""}`} aria-label="Main navigation">
        <div className="brand">
          <span className="dot" />
          <h2>{t("appName")}</h2>
        </div>
        <div className="role-tag">{t(`roles.${user.role}`, user.role)}</div>

        <nav>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === `/${user.role}`}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
              onClick={() => setMenuOpen(false)}
            >
              <span aria-hidden="true">{item.icon}</span> {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="spacer" />

        <div className="user-box">
          <div className="name">{user.name}</div>
          <div className="meta">{user.email}</div>
          <div className="meta">{user.area}</div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            {t("logout")}
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              aria-label={t("common.menu")}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              ☰
            </button>
            <div>
              <h1>{title}</h1>
              {subtitle && <div className="topbar-sub">{subtitle}</div>}
            </div>
          </div>
          <div className="topbar-actions">
            <LanguageSwitcher />
            <NotificationBell />
          </div>
        </header>

        {!online && (
          <div className="offline-banner" role="status">
            📶 {t("offlineBanner")}
          </div>
        )}
        {online && queueCount > 0 && (
          <div className="offline-banner info" role="status">
            <span>{t("queuedCount", { count: queueCount })}</span>
            <button type="button" className="btn btn-primary btn-sm" style={{ width: "auto" }} onClick={syncQueue}>
              {t("syncNow")}
            </button>
          </div>
        )}
        {syncMsg && (
          <div className="toast" role="status">{syncMsg}</div>
        )}

        <main className="content">{children}</main>
      </div>
    </div>
  );
}
