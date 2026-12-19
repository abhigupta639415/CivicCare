import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";
import LanguageSwitcher from "./LanguageSwitcher";

export default function UtilityBar() {
  const { t } = useTranslation();
  const { theme, toggleTheme, contrast, toggleContrast, fontScale, setFontScale } = useTheme();

  return (
    <div className="utility-bar">
      <div className="portal-container utility-inner">
        <a href="#main-content" className="skip-link">
          {t("skipToMain")}
        </a>

        <div className="utility-controls">
          <div className="utility-group" role="group" aria-label={t("textSize")}>
            <button
              type="button"
              className={`util-btn ${fontScale === "sm" ? "active" : ""}`}
              onClick={() => setFontScale("sm")}
              aria-label={t("decreaseText")}
              aria-pressed={fontScale === "sm"}
            >
              A-
            </button>
            <button
              type="button"
              className={`util-btn ${fontScale === "md" ? "active" : ""}`}
              onClick={() => setFontScale("md")}
              aria-label={t("defaultText")}
              aria-pressed={fontScale === "md"}
            >
              A
            </button>
            <button
              type="button"
              className={`util-btn ${fontScale === "lg" ? "active" : ""}`}
              onClick={() => setFontScale("lg")}
              aria-label={t("increaseText")}
              aria-pressed={fontScale === "lg"}
            >
              A+
            </button>
          </div>

          <button
            type="button"
            className={`util-btn ${contrast === "high" ? "active" : ""}`}
            onClick={toggleContrast}
            aria-pressed={contrast === "high"}
          >
            ◐ {contrast === "high" ? t("highContrastOn") : t("highContrastOff")}
          </button>

          <button
            type="button"
            className="util-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t("switchToLight") : t("switchToDark")}
            aria-pressed={theme === "dark"}
          >
            <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>{" "}
            {theme === "dark" ? t("lightMode") : t("darkMode")}
          </button>

          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
