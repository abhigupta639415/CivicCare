import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Building2, ChevronRight, UserRound } from "lucide-react";
import { SHOW_DEMO } from "../utils/demo";
import { ORGANISATION_PATH, SIGN_IN_PATH } from "../utils/roles";
import DemoRoles from "./DemoRoles";

const DOORS = [
  { portal: "citizen", to: SIGN_IN_PATH.citizen, icon: UserRound },
  { portal: "organisation", to: ORGANISATION_PATH, icon: Building2 },
];

/** The ways in on the home page: the two logins and the demo. */
export default function LoginDoors() {
  const { t } = useTranslation();
  return (
    <section className="doors" aria-labelledby="doors">
      <h2 id="doors">{t("login.choose")}</h2>
      {DOORS.map(({ portal, to, icon: Icon }) => (
        <Link key={portal} to={to} className="service" data-portal={portal}>
          <span className="service__icon">
            <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span>
            <strong>{t(`login.${portal}.title`)}</strong>
            <span>{t(`login.${portal}.short`)}</span>
          </span>
          <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
        </Link>
      ))}
      <p>
        {t("login.newHere")}{" "}
        <Link to={SIGN_IN_PATH.citizen} state={{ isNew: true }}>
          {t("login.register")}
        </Link>
      </p>
      {SHOW_DEMO && (
        <div className="doors__demo">
          <h3>{t("demo.see")}</h3>
          <p>{t("demo.seeText")}</p>
          <DemoRoles />
        </div>
      )}
    </section>
  );
}
