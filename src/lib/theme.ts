export type Theme = "light" | "dark";
export const THEME_KEY = "axiim-theme";
export const THEME_EVENT = "axiim-theme-change";
const COLORS = { light: "#F3F5F6", dark: "#0A0E14" };

/**
 * Runs in <head> before first paint, so the wrong theme never flashes.
 * Dark is the default for every new visitor, whatever their system setting.
 */
export const themeScript = `(function(){var d=document.documentElement;d.classList.add("js");var t="dark";try{if(localStorage.getItem("${THEME_KEY}")==="light")t="light"}catch(e){}d.dataset.theme=t;var m=document.createElement("meta");m.name="theme-color";m.id="theme-color";m.content=t==="dark"?"${COLORS.dark}":"${COLORS.light}";document.head.appendChild(m)})()`;

export const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.getElementById("theme-color")?.setAttribute("content", COLORS[theme]);
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private browsing: the choice still applies to this page.
  }
  applyTheme(theme);
}

export function subscribeTheme(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) applyTheme(e.newValue === "light" ? "light" : "dark");
  };
  window.addEventListener(THEME_EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}
