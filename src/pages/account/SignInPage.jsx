import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { Breadcrumb, useDocumentTitle } from "../../components/Page";
import { PORTAL_ICON } from "../../components/LoginDoors";
import SignIn from "../../components/SignIn";
import { SIGN_IN_PATH } from "../../utils/roles";

/** One page for citizens and one for the municipal organisation, each leading to its own dashboard. */
export default function SignInPage({ portal }) {
  const { t } = useTranslation();
  const title = t(`login.${portal}.title`);
  const other = portal === "citizen" ? "organisation" : "citizen";
  const Icon = PORTAL_ICON[portal];
  useDocumentTitle(title);

  return (
    <div className="wrap">
      <Breadcrumb title={title} />
      <div className="login" data-portal={portal}>
        <div className="login__about">
          <Icon className="login__icon" size={40} strokeWidth={1.5} aria-hidden="true" />
          <h1>{title}</h1>
          <p>{t(`login.${portal}.text`)}</p>
          <ul>
            {["one", "two", "three"].map((point) => (
              <li key={point}>
                <Check size={17} strokeWidth={2.75} aria-hidden="true" />
                {t(`login.${portal}.points.${point}`)}
              </li>
            ))}
          </ul>
        </div>
        <SignIn portal={portal} />
        <p className="login__other">
          {t(`login.${portal}.other`)} <Link to={SIGN_IN_PATH[other]}>{t(`login.${other}.title`)}</Link>
        </p>
      </div>
    </div>
  );
}
