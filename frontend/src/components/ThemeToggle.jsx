import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import "../styles/theme.css";

function initialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // The page still works if browser storage is disabled.
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function ThemeToggle({ language }) {
  const [theme, setTheme] = useState(initialTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Retain the preference for this session when storage is unavailable.
    }
  }, [theme]);
  const dark = theme === "dark";
  const label = language === "ur" ? "تاریک منظر" : "Dark mode";
  return (
    <button
      type="button"
      className="plain theme-toggle"
      aria-pressed={dark}
      aria-label={label}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
      {label}
    </button>
  );
}
