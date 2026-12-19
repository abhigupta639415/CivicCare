import { useTranslation } from "react-i18next";

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  function change(lang) {
    i18n.changeLanguage(lang);
    try {
      localStorage.setItem("civiccare_lang", lang);
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div className="lang-switch" role="group" aria-label={t("common.language")}>
      <button
        type="button"
        className={i18n.language === "en" ? "active" : ""}
        onClick={() => change("en")}
        aria-pressed={i18n.language === "en"}
      >
        EN
      </button>
      <button
        type="button"
        className={i18n.language === "hi" ? "active" : ""}
        onClick={() => change("hi")}
        aria-pressed={i18n.language === "hi"}
      >
        हिन्दी
      </button>
    </div>
  );
}
