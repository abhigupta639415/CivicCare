import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { DEPARTMENTS } from "../api";
import { formatFullDate } from "../utils/format";
import BrandMark from "./BrandMark";

const LINKS = [
  { title: "footer.portal", items: ["about", "help", "map"] },
  { title: "footer.policies", items: ["accessibility", "privacy", "terms"] },
];

export default function Footer() {
  const { t, i18n } = useTranslation();
  return (
    <footer className="footer">
      <div className="wrap footer__columns">
        <div>
          <BrandMark onDark />
          <p>{t("footer.summary")}</p>
        </div>
        {LINKS.map(({ title, items }) => (
          <nav key={title} aria-label={t(title)}>
            <h2>{t(title)}</h2>
            <ul>
              {items.map((page) => (
                <li key={page}>
                  <Link to={`/${page}`}>{t(`footer.${page}`)}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2>{t("footer.departments")}</h2>
          <ul>
            {DEPARTMENTS.filter((name) => name !== "General").map((name) => (
              <li key={name}>{t(`department.${name}`)}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="footer__base">
        <div className="wrap">
          <p>{t("footer.disclaimer")}</p>
          <p>{t("footer.updated", { date: formatFullDate(__BUILD_DATE__, i18n.language) })}</p>
        </div>
      </div>
    </footer>
  );
}
