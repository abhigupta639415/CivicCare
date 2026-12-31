import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LogOut } from "lucide-react";
import { isDemo } from "../api";
import { useAuth } from "../context/AuthContext";
import useDemo from "../hooks/useDemo";
import { DEMO_EMAIL } from "../utils/demo";
import FilterTabs from "./FilterTabs";

/** Says that this is only a demo, and lets the visitor look at it from the side of another role. */
export default function DemoBar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const openDemo = useDemo();
  const navigate = useNavigate();
  if (!user || !isDemo()) return null;

  return (
    <section className="demo-bar" aria-label={t("demo.title")}>
      <div className="wrap">
        <p>
          <strong>{t("demo.title")}:</strong> <span>{t("demo.barText")}</span>
        </p>
        <FilterTabs
          label={t("demo.viewAs")}
          value={user.role}
          onChange={openDemo}
          options={Object.keys(DEMO_EMAIL).map((role) => ({ value: role, label: t(`roles.${role}`) }))}
        />
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            logout();
            navigate("/");
          }}
        >
          <LogOut size={16} strokeWidth={2} aria-hidden="true" />
          {t("demo.leave")}
        </button>
      </div>
    </section>
  );
}
