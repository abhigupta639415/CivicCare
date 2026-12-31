import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronDown, LogOut, Menu } from "lucide-react";
import { isDemo } from "../api";
import { useAuth } from "../context/AuthContext";
import { SIGN_IN_PATH, getPortal, getRoleHome } from "../utils/roles";
import BrandMark from "./BrandMark";
import DisplayControls from "./DisplayControls";
import NotificationBell from "./NotificationBell";
import Popover from "./Popover";
import useMarker from "../hooks/useMarker";
import { INFO_NAV, LOGIN_NAV, NAV, PUBLIC_NAV, REPORT_PATH } from "./navigation";

/** The one main action. A visitor signs in first and is then taken to the form. */
export function LodgeButton({ className = "", kind }) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const path = kind ? `${REPORT_PATH}?kind=${kind}` : REPORT_PATH;
  return (
    <Link to={user ? path : SIGN_IN_PATH.citizen} state={user ? undefined : { next: path }} className={`btn btn-signal ${className}`}>
      {t("nav.reportIssue")}
    </Link>
  );
}

function LoginMenu() {
  const { t } = useTranslation();
  return (
    <Popover
      button={(props) => (
        <button type="button" className="btn btn-outline login-menu" {...props}>
          {t("login.menu")}
          <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    >
      {() => (
        <div className="account-menu__links">
          {LOGIN_NAV.map(({ to, key }) => (
            <Link key={to} to={to}>
              {t(key)}
            </Link>
          ))}
        </div>
      )}
    </Popover>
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
            <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="icon-btn" aria-label={t("common.menu")} {...props}>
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
            {(user ? INFO_NAV : [...LOGIN_NAV, ...PUBLIC_NAV]).map(({ to, key }) => (
              <Link key={to} to={to}>
                {t(key)}
              </Link>
            ))}
            {user && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate(SIGN_IN_PATH[user.role]);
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
  const { pathname } = useLocation();
  const menu = useMarker('[aria-current="page"]');
  // The main action is a button of its own up here, so it is not in the menu bar as well
  const items = user ? (NAV[user.role] || []).filter(({ to }) => to !== REPORT_PATH) : PUBLIC_NAV;
  // Not on the form itself, nor on the home page, which has it in its banner, nor where it would lead back to the same page
  const canLodge = pathname !== REPORT_PATH && (user ? user.role === "citizen" : pathname !== "/" && !pathname.startsWith(SIGN_IN_PATH.citizen));

  return (
    <>
      <header className="masthead">
        <div className="wrap">
          <Link to={user ? getRoleHome(user.role) : "/"} className="brand">
            <BrandMark>
              <span className="brand__line">
                {t(user ? `login.portal.${getPortal(user.role)}` : "appLine")}
                {user && isDemo() && <span className="demo-tag">{t("demo.title")}</span>}
              </span>
            </BrandMark>
          </Link>
          <div className="masthead__actions">
            {canLodge && <LodgeButton className="masthead__wide" />}
            {user ? (
              <NotificationBell key={user.id} />
            ) : (
              <div className="masthead__wide">
                <LoginMenu />
              </div>
            )}
            <div className={user ? undefined : "only-narrow"}>
              <AccountMenu />
            </div>
          </div>
        </div>
      </header>
      <div className="menubar">
        <div className="wrap">
          <nav ref={menu} className="nav" aria-label={t("nav.label")}>
            {items.map(({ to, key, end }) => (
              <NavLink key={to} to={to} end={end}>
                {t(key)}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}

/** The same places at the bottom of the screen on a phone. */
export function TabBar() {
  const { user } = useAuth();
  const { t } = useTranslation();
  useLocation(); // Drawn again when the page changes, which moves the marker
  const bar = useMarker('[aria-current="page"]');
  return (
    <nav ref={bar} className="tabbar" aria-label={t("nav.label")}>
      {(NAV[user.role] || []).map(({ to, key, short, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end}>
          <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
          {t(short || key)}
        </NavLink>
      ))}
    </nav>
  );
}
