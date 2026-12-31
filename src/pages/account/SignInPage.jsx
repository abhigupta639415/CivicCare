import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Check } from "lucide-react";
import { ROLE_ICON } from "../../components/navigation";
import { Breadcrumb, useDocumentTitle } from "../../components/Page";
import SignIn from "../../components/SignIn";
import { ORGANISATION_PATH, SIGN_IN_PATH, getPortal } from "../../utils/roles";

/** The login page of one role, leading to the dashboard of that role. */
export default function SignInPage({ role }) {
  const { t } = useTranslation();
  const title = t("login.titleFor", { role: t(`roles.${role}`) });
  const portal = getPortal(role);
  const isStaff = portal === "organisation";
  const Icon = ROLE_ICON[role];
  useDocumentTitle(title);

  return (
    <div className="wrap">
      <Breadcrumb title={title} parent={isStaff ? { to: ORGANISATION_PATH, title: t("login.organisation.title") } : undefined} />
      <div className="login" data-portal={portal}>
        <div className="login__about">
          <Icon className="login__icon" size={40} strokeWidth={1.5} aria-hidden="true" />
          <h1>{title}</h1>
          <p>{t(`login.${role}.text`)}</p>
          <ul>
            {["one", "two", "three"].map((point) => (
              <li key={point}>
                <Check size={17} strokeWidth={2.75} aria-hidden="true" />
                {t(`login.${role}.points.${point}`)}
              </li>
            ))}
          </ul>
          {isStaff && (
            <Link to={ORGANISATION_PATH} className="login__change">
              <ArrowLeft size={17} strokeWidth={2.25} aria-hidden="true" />
              {t("login.change")}
            </Link>
          )}
        </div>
        {/* Keyed, so that nothing typed in for one role is left over for another */}
        <SignIn key={role} role={role} />
        <p className="login__other">
          {t(`login.${portal}.other`)}{" "}
          <Link to={isStaff ? SIGN_IN_PATH.citizen : ORGANISATION_PATH}>{t(`login.${isStaff ? "citizen" : "organisation"}.title`)}</Link>
        </p>
      </div>
    </div>
  );
}
