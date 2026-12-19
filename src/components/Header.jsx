import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getRoleHome } from "../utils/roles";
import BrandMark from "./BrandMark";
import NotificationBell from "./NotificationBell";

export default function Header() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="portal-header">
      <div className="portal-container header-inner">
        <Link to={user ? getRoleHome(user.role) : "/login"} className="header-brand">
          <BrandMark size={38} />
          <div className="header-brand-text">
            <span className="brand-wordmark">{t("appName")}</span>
            <span className="brand-subtitle">{t("portalSubtitle")}</span>
          </div>
        </Link>

        <div className="header-right">
          {user ? (
            <>
              <NotificationBell />
              <div className="header-user">
                <span className="header-user-name">{user.name}</span>
                <span className="role-chip">{t(`roles.${user.role}`, user.role)}</span>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{t("logout")}</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm" style={{ width: "auto" }}>
              {t("signIn")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
