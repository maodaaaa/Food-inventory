import { STORAGE_KEYS, THEMES } from "./config.js";
import { loadText, saveText } from "./storage.js";

export function initTheme(toggleButton) {
  applyTheme(toggleButton, loadTheme());

  toggleButton.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === THEMES.dark ? THEMES.light : THEMES.dark;
    applyTheme(toggleButton, nextTheme);
    saveText(STORAGE_KEYS.theme, nextTheme);
  });
}

function loadTheme() {
  const saved = loadText(STORAGE_KEYS.theme);
  if (saved === THEMES.dark || saved === THEMES.light) return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? THEMES.dark : THEMES.light;
}

function applyTheme(toggleButton, theme) {
  const isDark = theme === THEMES.dark;
  const label = isDark ? "ライトモードに切り替える" : "ダークモードに切り替える";

  document.body.dataset.theme = theme;
  toggleButton.textContent = isDark ? "☀" : "☾";
  toggleButton.setAttribute("aria-pressed", String(isDark));
  toggleButton.setAttribute("title", label);
  toggleButton.setAttribute("aria-label", label);
}
