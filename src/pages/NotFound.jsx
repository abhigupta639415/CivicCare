import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AppShell from "../components/AppShell";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <AppShell
      title={`404 — ${t("common.pageNotFound")}`}
      breadcrumbs={[{ label: t("home"), to: "/" }, { label: "404" }]}
    >
      <div className="empty-state" style={{ maxWidth: 560, margin: "2rem auto" }}>
        <div className="icon" aria-hidden="true">404</div>
        <p style={{ marginBottom: "1rem" }}>{t("common.pageNotFoundDesc")}</p>
        <Link to="/" className="btn btn-primary btn-sm" style={{ width: "auto" }}>
          {t("common.backHome")}
        </Link>
      </div>
    </AppShell>
  );
}
