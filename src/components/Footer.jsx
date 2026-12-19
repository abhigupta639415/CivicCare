import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="portal-footer">
      <div className="portal-container footer-inner">
        <nav aria-label="Footer navigation" className="footer-links">
          <Link to="/about">{t("footer.about")}</Link>
          <Link to="/help">{t("footer.help")}</Link>
          <Link to="/accessibility">{t("footer.accessibility")}</Link>
          <Link to="/privacy">{t("footer.privacy")}</Link>
          <Link to="/terms">{t("footer.terms")}</Link>
        </nav>
        <p className="footer-meta">{t("footer.lastUpdated")}</p>
        <p className="footer-disclaimer">{t("footer.disclaimer")}</p>
      </div>
    </footer>
  );
}
