import { useTranslation } from "react-i18next";
import { Contrast, Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import LanguageSwitcher from "./LanguageSwitcher";

const SIZES = [
  { value: "sm", label: "A-", name: "decreaseText" },
  { value: "md", label: "A", name: "defaultText" },
  { value: "lg", label: "A+", name: "increaseText" },
];

/** Text size, contrast, day or night, and language. In the top strip, or in the menu on a phone. */
export default function DisplayControls() {
  const { t } = useTranslation();
  const { theme, toggleTheme, contrast, toggleContrast, fontScale, setFontScale } = useTheme();
  const isDark = theme === "dark";
  const ThemeIcon = isDark ? Sun : Moon;

  return (
    <div className="display">
      <div className="display__group" role="group" aria-label={t("textSize")}>
        {SIZES.map(({ value, label, name }) => (
          <button key={value} type="button" aria-label={`${label}, ${t(name)}`} aria-pressed={fontScale === value} onClick={() => setFontScale(value)}>
            {label}
          </button>
        ))}
      </div>
      <button type="button" aria-pressed={contrast === "high"} onClick={toggleContrast}>
        <Contrast size={15} strokeWidth={2.25} aria-hidden="true" />
        {t("highContrast")}
      </button>
      <button type="button" aria-label={`${t(isDark ? "lightMode" : "darkMode")}: ${t(isDark ? "switchToLight" : "switchToDark")}`} onClick={toggleTheme}>
        <ThemeIcon key={theme} className="turns-in" size={15} strokeWidth={2.25} aria-hidden="true" />
        {t(isDark ? "lightMode" : "darkMode")}
      </button>
      <LanguageSwitcher />
    </div>
  );
}
