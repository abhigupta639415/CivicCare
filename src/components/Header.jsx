import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import * as m from "motion/react-m";
import { ChevronDown, LogOut, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getRoleHome } from "../utils/roles";
import BrandMark from "./BrandMark";
import DisplayControls from "./DisplayControls";
import NotificationBell from "./NotificationBell";
import Popover from "./Popover";
import { settle } from "./Motion";
import { NAV, PUBLIC_NAV } from "./navigation";

const reportPath = "/citizen/report";

function MainNav({ items }) {
  const { t } = useTranslation();
  return (
    <nav className="nav" aria-label={t("nav.label")}>
      {items.map(({ to, key, end }) => (
        <NavLink key={to} to={to} end={end}>
          {({ isActive }) => (
            <>
              {t(key)}
              {isActive && <m.span layoutId="nav-line" className="nav__line" transition={settle} />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function AccountMenu() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Popover
      button={(props) =>
        user ? (
          <button type="button" className="account" aria-label={t("account.label", { name: user.name })} {...props}>
            <span className="avatar" aria-hidden="true" data-letter={user.name.trim().charAt(0).toUpperCase()} />
            <span>{user.name.split(" ")[0]}</span>
            <ChevronDown size={16} strokeWidth={2.25} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="icon-btn account--guest" aria-label={t("common.menu")} {...props}>
            <Menu size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        )
      }
    >
      {() => (
        <div className="account-menu">
          {user && (
            <div className="account-menu__who">
              <strong>{user.name}</strong>
              <span className="muted small">
                {t(`roles.${user.role}`, user.role)}, {user.area}
              </span>
            </div>
          )}
          <div className="account-menu__display">
            <DisplayControls />
          </div>
          <div className="account-menu__links">
            {(user ? PUBLIC_NAV.slice(1) : PUBLIC_NAV).map(({ to, key }) => (
              <Link key={to} to={to}>
                {t(key)}
              </Link>
            ))}
            {user && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                <LogOut size={18} strokeWidth={2} aria-hidden="true" />
                {t("logout")}
              </button>
            )}
          </div>
        </div>
      )}
    </Popover>
  );
}

export default function Header() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const items = user ? (NAV[user.role] || []).filter((item) => !item.isReport) : PUBLIC_NAV;

  return (
    <header className="header">
      <div className="wrap">
        <Link to={user ? getRoleHome(user.role) : "/login"} className="brand">
          <BrandMark size={34} />
          {t("appName")}
        </Link>
        <MainNav items={items} />
        <div className="header__actions">
          {user?.role === "citizen" && (
            <Link to={reportPath} className="btn btn-signal btn-sm header__report">
              {t("nav.reportIssue")}
            </Link>
          )}
          {user && <NotificationBell />}
          <div className={user ? undefined : "only-narrow"}>
            <AccountMenu />
          </div>
        </div>
      </div>
    </header>
  );
}

/** The same places at the bottom of the screen, within reach of a thumb. */
export function TabBar() {
  const { user } = useAuth();
  const { t } = useTranslation();
  return (
    <nav className="tabbar" aria-label={t("nav.label")}>
      {(NAV[user.role] || []).map(({ to, key, short, icon: Icon, end, isReport }) => (
        <NavLink key={to} to={to} end={end} className={isReport ? "tabbar__report" : undefined}>
          {({ isActive }) => (
            <>
              {isActive && !isReport && <m.span layoutId="tab-line" className="tabbar__line" transition={settle} />}
              <Icon size={22} strokeWidth={2} aria-hidden="true" />
              {t(short || key)}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
