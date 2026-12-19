import { useTranslation } from "react-i18next";
import { Contrast, Moon, Sun } from "lucide-react";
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
          <div className="pill-group" role="group" aria-label={t("textSize")}>
            <button
              type="button"
              className={`pill-btn ${fontScale === "sm" ? "active" : ""}`}
              onClick={() => setFontScale("sm")}
              aria-label={t("decreaseText")}
              aria-pressed={fontScale === "sm"}
            >
              A-
            </button>
            <button
              type="button"
              className={`pill-btn ${fontScale === "md" ? "active" : ""}`}
              onClick={() => setFontScale("md")}
              aria-label={t("defaultText")}
              aria-pressed={fontScale === "md"}
            >
              A
            </button>
            <button
              type="button"
              className={`pill-btn ${fontScale === "lg" ? "active" : ""}`}
              onClick={() => setFontScale("lg")}
              aria-label={t("increaseText")}
              aria-pressed={fontScale === "lg"}
            >
              A+
            </button>
          </div>

          <button
            type="button"
            className={`pill-toggle ${contrast === "high" ? "active" : ""}`}
            onClick={toggleContrast}
            aria-pressed={contrast === "high"}
          >
            <Contrast size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>{contrast === "high" ? t("highContrastOn") : t("highContrastOff")}</span>
          </button>

          <button
            type="button"
            className="pill-toggle"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t("switchToLight") : t("switchToDark")}
            aria-pressed={theme === "dark"}
          >
            {theme === "dark" ? (
              <Sun size={14} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon size={14} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{theme === "dark" ? t("lightMode") : t("darkMode")}</span>
          </button>

          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
