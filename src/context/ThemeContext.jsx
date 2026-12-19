import { createContext, useContext, useEffect, useState } from "react";
import i18n from "../i18n";

const ThemeContext = createContext(null);

const THEME_KEY = "civiccare_theme";
const CONTRAST_KEY = "civiccare_contrast";
const FONT_KEY = "civiccare_font_scale";

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function getInitialContrast() {
  try {
    return localStorage.getItem(CONTRAST_KEY) === "high" ? "high" : "normal";
  } catch {
    return "normal";
  }
}

function getInitialFontScale() {
  try {
    const saved = localStorage.getItem(FONT_KEY);
    if (saved === "sm" || saved === "md" || saved === "lg") return saved;
  } catch {
    // ignore
  }
  return "md";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [contrast, setContrast] = useState(getInitialContrast);
  const [fontScale, setFontScale] = useState(getInitialFontScale);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0B0F17" : "#111827");
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-contrast", contrast);
    try {
      localStorage.setItem(CONTRAST_KEY, contrast);
    } catch {
      // ignore
    }
  }, [contrast]);

  useEffect(() => {
    document.documentElement.setAttribute("data-font-scale", fontScale);
    try {
      localStorage.setItem(FONT_KEY, fontScale);
    } catch {
      // ignore
    }
  }, [fontScale]);

  // Keep <html lang="en|hi"> synced with i18next
  useEffect(() => {
    const syncLang = (lng) => {
      document.documentElement.setAttribute("lang", lng?.startsWith("hi") ? "hi" : "en");
    };
    syncLang(i18n.language);
    i18n.on("languageChanged", syncLang);
    return () => i18n.off("languageChanged", syncLang);
  }, []);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const toggleContrast = () => setContrast((c) => (c === "high" ? "normal" : "high"));

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        contrast,
        toggleContrast,
        fontScale,
        setFontScale,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
