import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../components/Page";

export default function NotFound() {
  const { t } = useTranslation();
  useDocumentTitle(t("notFound.title"));
  return (
    <div className="wrap lost">
      <div className="barrier" aria-hidden="true">
        <i />
        <i />
        <span className="road" />
      </div>
      <h1>{t("notFound.title")}</h1>
      <p>{t("notFound.text")}</p>
      <Link to="/" className="btn btn-primary">
        {t("notFound.back")}
      </Link>
    </div>
  );
}
