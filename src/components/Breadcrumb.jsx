import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Breadcrumb({ items = [] }) {
  const { t } = useTranslation();
  if (!items.length) return null;

  return (
    <nav className="breadcrumb-bar" aria-label={t("breadcrumb")}>
      <div className="portal-container">
        <ol className="breadcrumb-list">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={`${item.label}-${idx}`} className="breadcrumb-item">
                {item.to && !isLast ? (
                  <Link to={item.to}>{item.label}</Link>
                ) : (
                  <span aria-current={isLast ? "page" : undefined}>{item.label}</span>
                )}
                {!isLast && <span className="breadcrumb-sep" aria-hidden="true">/</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
