import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { getRoleHome } from "../utils/roles";
import AppShell from "./AppShell";

export default function DashboardLayout({ title, subtitle, breadcrumbs, children }) {
  const { user } = useAuth();
  const { t } = useTranslation();

  const defaultCrumbs =
    breadcrumbs ||
    (user
      ? [
          { label: t(`roles.${user.role}`, user.role), to: getRoleHome(user.role) },
          ...(title ? [{ label: title }] : []),
        ]
      : title
        ? [{ label: t("home"), to: "/login" }, { label: title }]
        : []);

  return (
    <AppShell title={title} subtitle={subtitle} breadcrumbs={defaultCrumbs}>
      {children}
    </AppShell>
  );
}
