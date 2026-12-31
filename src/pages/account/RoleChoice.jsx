import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Building2, ChevronRight } from "lucide-react";
import { ROLE_ICON } from "../../components/navigation";
import { Breadcrumb, useDocumentTitle } from "../../components/Page";
import useDemo from "../../hooks/useDemo";
import { DEMO_PASSWORD, SHOW_DEMO } from "../../utils/demo";
import { SIGN_IN_PATH, STAFF_ROLES } from "../../utils/roles";

/** Staff say here what they do. The login page of that role comes next. */
export default function RoleChoice() {
  const { t } = useTranslation();
  const openDemo = useDemo();
  const [opening, setOpening] = useState(null);
  useDocumentTitle(t("login.organisation.title"));

  return (
    <div className="wrap">
      <Breadcrumb title={t("login.organisation.title")} />
      <div className="login login--roles" data-portal="organisation">
        <div className="login__about">
          <Building2 className="login__icon" size={40} strokeWidth={1.5} aria-hidden="true" />
          <h1>{t("login.organisation.title")}</h1>
          <p>{t("login.organisation.text")}</p>
        </div>
        <ul className="roles">
          {STAFF_ROLES.map((role) => {
            const Icon = ROLE_ICON[role];
            const name = t(`roles.${role}`);
            return (
              <li key={role} className="role">
                <Icon size={32} strokeWidth={1.6} aria-hidden="true" />
                <h2>{name}</h2>
                <p>{t(`login.${role}.text`)}</p>
                <Link to={SIGN_IN_PATH[role]} className="btn btn-primary">
                  {t("signIn")}
                  <span className="sr-only">{name}</span>
                  <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
                </Link>
                {SHOW_DEMO && (
                  <button
                    type="button"
                    className={`btn btn-outline ${opening === role ? "is-busy" : ""}`}
                    disabled={Boolean(opening)}
                    onClick={() => {
                      setOpening(role);
                      openDemo(role);
                    }}
                  >
                    {t("demo.see")}
                    <span className="sr-only">{name}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {SHOW_DEMO && (
          <p className="login__demo">
            {t("demo.seeText")} {t("demo.password")} <code>{DEMO_PASSWORD}</code>
          </p>
        )}
        <p className="login__other">
          {t("login.organisation.other")} <Link to={SIGN_IN_PATH.citizen}>{t("login.citizen.title")}</Link>
        </p>
      </div>
    </div>
  );
}
