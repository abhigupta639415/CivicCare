import { useTranslation } from "react-i18next";

/** The CivicCare logo: hands around the city, and the name. `onDark` is for the footer. */
export default function BrandMark({ onDark = false, children }) {
  const { t } = useTranslation();
  return (
    <span className="brand__logo" data-on-dark={onDark}>
      <span className="brand__mark" aria-hidden="true" />
      <span>
        <span className="brand__word" role="img" aria-label={t("appName")} />
        {children}
      </span>
    </span>
  );
}
