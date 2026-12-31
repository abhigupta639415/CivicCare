import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const LINKS = ["about", "help", "accessibility", "privacy", "terms"];

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="wrap">
        <nav aria-label={t("footer.label")}>
          {LINKS.map((page) => (
            <Link key={page} to={`/${page}`}>
              {t(`footer.${page}`)}
            </Link>
          ))}
        </nav>
        <p>{t("footer.disclaimer")}</p>
      </div>
    </footer>
  );
}
