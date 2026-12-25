export type ThemeChoice = "light" | "dark" | "system";
export const THEME_KEY = "axiim-theme";
export const THEME_EVENT = "axiim-theme-change";
const COLORS = { light: "#F3F5F6", dark: "#0A0E14" };

/** Runs in <head> before first paint, so the wrong theme never flashes. */
export const themeScript = `(function(){var d=document.documentElement;d.classList.add("js");var c="system";try{c=localStorage.getItem("${THEME_KEY}")||"system"}catch(e){}var t=c==="light"||c==="dark"?c:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.dataset.theme=t;var m=document.createElement("meta");m.name="theme-color";m.id="theme-color";m.content=t==="dark"?"${COLORS.dark}":"${COLORS.light}";document.head.appendChild(m)})()`;

export function readChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export function applyTheme(choice: ThemeChoice) {
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const theme = dark ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  document.getElementById("theme-color")?.setAttribute("content", COLORS[theme]);
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function saveTheme(choice: ThemeChoice) {
  try {
    if (choice === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Private browsing: the choice still applies to this page.
  }
  applyTheme(choice);
}

export function subscribeTheme(cb: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (readChoice() === "system") applyTheme("system");
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) applyTheme(readChoice());
  };
  window.addEventListener(THEME_EVENT, cb);
  window.addEventListener("storage", onStorage);
  media.addEventListener("change", onSystem);
  return () => {
    window.removeEventListener(THEME_EVENT, cb);
    window.removeEventListener("storage", onStorage);
    media.removeEventListener("change", onSystem);
  };
}
