import { useTranslation } from "react-i18next";
import { changeScreen } from "../utils/transitions";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी", className: "is-hindi" },
];

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  function change(code) {
    if (code === i18n.language) return;
    changeScreen(() => {
      i18n.changeLanguage(code);
    });
    try {
      localStorage.setItem("civiccare_lang", code);
    } catch {
      // Private browsing: the choice lasts until the page is closed
    }
  }

  return (
    <div className="display__group" role="group" aria-label={t("common.language")}>
      {LANGUAGES.map(({ code, label, className }) => (
        <button key={code} type="button" lang={code} className={className} aria-pressed={i18n.language === code} onClick={() => change(code)}>
          {label}
        </button>
      ))}
    </div>
  );
}
