import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getRoleHome } from "../utils/roles";

export function useDocumentTitle(title) {
  const { t } = useTranslation();
  const appName = t("appName");
  useEffect(() => {
    document.title = title ? `${title} | ${appName}` : appName;
  }, [title, appName]);
}

/** `parent` is the page between the home page and this one, as { to, title }. */
export function Breadcrumb({ title, parent }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  return (
    <nav aria-label={t("common.breadcrumb")}>
      <ol className="crumbs">
        <li>
          <Link to={user ? getRoleHome(user.role) : "/"}>{t("nav.home")}</Link>
          <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
        </li>
        {parent && (
          <li>
            <Link to={parent.to}>{parent.title}</Link>
            <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
          </li>
        )}
        <li aria-current="page">{title}</li>
      </ol>
    </nav>
  );
}

/** `takesOver` is for a screen that replaces another at the same address: it starts at the top and is read out. */
export default function Page({ title, subtitle, action, isHome = false, takesOver = false, children }) {
  const heading = useRef(null);
  useDocumentTitle(title);

  useEffect(() => {
    if (!takesOver) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current.focus({ preventScroll: true });
  }, [takesOver]);

  return (
    <div className="wrap">
      {!isHome && <Breadcrumb title={title} />}
      <div className="page-head">
        <div>
          <h1 ref={heading} tabIndex={takesOver ? -1 : undefined}>
            {title}
          </h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
