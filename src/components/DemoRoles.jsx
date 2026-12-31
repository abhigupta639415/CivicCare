import { useState } from "react";
import { useTranslation } from "react-i18next";
import useDemo from "../hooks/useDemo";
import { DEMO_EMAIL } from "../utils/demo";
import { ROLE_ICON } from "./navigation";

/** One button for each role. Each opens its demo at once. */
export default function DemoRoles() {
  const { t } = useTranslation();
  const openDemo = useDemo();
  const [opening, setOpening] = useState(null);

  return (
    <ul className="demo-roles">
      {Object.keys(DEMO_EMAIL).map((role) => {
        const Icon = ROLE_ICON[role];
        return (
          <li key={role}>
            <button
              type="button"
              className={opening === role ? "is-busy" : undefined}
              disabled={Boolean(opening)}
              onClick={() => {
                setOpening(role);
                openDemo(role);
              }}
            >
              <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
              {t(`roles.${role}`)}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
