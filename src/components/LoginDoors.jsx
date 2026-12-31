import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Building2, ChevronRight, UserRound } from "lucide-react";
import { SIGN_IN_PATH } from "../utils/roles";

export const PORTAL_ICON = { citizen: UserRound, organisation: Building2 };

/** The two ways in on the home page. */
export default function LoginDoors() {
  const { t } = useTranslation();
  return (
    <section className="doors" aria-labelledby="doors">
      <h2 id="doors">{t("login.choose")}</h2>
      {Object.entries(SIGN_IN_PATH).map(([portal, path]) => {
        const Icon = PORTAL_ICON[portal];
        return (
          <Link key={portal} to={path} className="service" data-portal={portal}>
            <span className="service__icon">
              <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span>
              <strong>{t(`login.${portal}.title`)}</strong>
              <span>{t(`login.${portal}.short`)}</span>
            </span>
            <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
          </Link>
        );
      })}
      <p>
        {t("login.newHere")}{" "}
        <Link to={SIGN_IN_PATH.citizen} state={{ isNew: true }}>
          {t("login.register")}
        </Link>
      </p>
    </section>
  );
}
