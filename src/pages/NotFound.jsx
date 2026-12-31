import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FileQuestion } from "lucide-react";
import { useDocumentTitle } from "../components/Page";

export default function NotFound() {
  const { t } = useTranslation();
  useDocumentTitle(t("notFound.title"));
  return (
    <div className="wrap lost">
      <FileQuestion size={56} strokeWidth={1.4} aria-hidden="true" />
      <h1>{t("notFound.title")}</h1>
      <p>{t("notFound.text")}</p>
      <Link to="/" className="btn btn-primary">
        {t("notFound.back")}
      </Link>
    </div>
  );
}
