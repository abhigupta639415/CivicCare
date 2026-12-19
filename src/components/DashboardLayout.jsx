import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

const NAV_BY_ROLE = {
  citizen: [
    { to: "/citizen", label: "Dashboard", icon: "🏠" },
    { to: "/citizen/report", label: "Report an Issue", icon: "📝" },
    { to: "/citizen/complaints", label: "My Complaints", icon: "📋" },
  ],
  municipal: [
    { to: "/municipal", label: "Overview", icon: "📊" },
    { to: "/municipal/issues", label: "All Complaints", icon: "📋" },
    { to: "/municipal/assign", label: "Assign Departments", icon: "🧭" },
  ],
  electrician: [
    { to: "/electrician", label: "My Tasks", icon: "⚡" },
    { to: "/electrician/completed", label: "Completed Jobs", icon: "✅" },
  ],
  fieldworker: [
    { to: "/fieldworker", label: "My Tasks", icon: "🛠️" },
    { to: "/fieldworker/completed", label: "Completed Jobs", icon: "✅" },
  ],
};

const ROLE_LABEL = {
  citizen: "Citizen",
  municipal: "Municipal Admin",
  electrician: "Electrician",
  fieldworker: "Field Worker",
};

export default function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = NAV_BY_ROLE[user.role] || [];

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="dot" />
          <h2>CivicCare</h2>
        </div>
        <div className="role-tag">{ROLE_LABEL[user.role]}</div>

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === `/${user.role}`}
            className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
          >
            <span>{item.icon}</span> {item.label}
          </NavLink>
        ))}

        <div className="spacer" />

        <div className="user-box">
          <div className="name">{user.name}</div>
          <div className="meta">{user.email}</div>
          <div className="meta">Area: {user.area}</div>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <div className="main-area">
        <div className="topbar">
          <div>
            <h1>{title}</h1>
            {subtitle && <div className="topbar-sub">{subtitle}</div>}
          </div>
          <div className="topbar-actions">
            <NotificationBell />
          </div>
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
