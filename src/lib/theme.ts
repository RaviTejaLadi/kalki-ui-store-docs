import { buildHub } from "kalki-ui-store";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "color-scheme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredMode(): ThemeMode {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark") return raw;
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  return "system";
}

function applyThemeToDOM(mode: ThemeMode, resolved: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = mode === "system" ? "light dark" : mode;
  }
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

interface ThemeHubState {
  mode: ThemeMode;
  systemTheme: ResolvedTheme;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  syncFromExternal: () => void;
}

const initialMode = readStoredMode();
const initialSystem = getSystemTheme();
const initialResolved: ResolvedTheme =
  initialMode === "system" ? initialSystem : initialMode;

applyThemeToDOM(initialMode, initialResolved);

/**
 * Powered by kalki-ui-store — manages Light / Dark / System theme,
 * syncs `<meta name="color-scheme">`, Tailwind `.dark` class, localStorage,
 * OS preference changes, and cross-tab storage events.
 */
export const useThemeStore = buildHub<ThemeHubState>((patch, read) => ({
  mode: initialMode,
  systemTheme: initialSystem,
  resolvedTheme: initialResolved,
  setMode: (mode) => {
    try {
      if (mode === "system") {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, mode);
      }
    } catch {
      // Theme still applies even if storage is unavailable
    }
    const systemTheme = read().systemTheme;
    const resolvedTheme: ResolvedTheme = mode === "system" ? systemTheme : mode;
    applyThemeToDOM(mode, resolvedTheme);
    patch({ mode, resolvedTheme });
  },
  syncFromExternal: () => {
    const mode = readStoredMode();
    const systemTheme = getSystemTheme();
    const resolvedTheme: ResolvedTheme = mode === "system" ? systemTheme : mode;
    applyThemeToDOM(mode, resolvedTheme);
    patch({ mode, systemTheme, resolvedTheme });
  },
}));

if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMediaChange = () => {
    const systemTheme = mediaQuery.matches ? "dark" : "light";
    const { mode } = useThemeStore.read();
    const resolvedTheme: ResolvedTheme = mode === "system" ? systemTheme : mode;
    applyThemeToDOM(mode, resolvedTheme);
    useThemeStore.patch({ systemTheme, resolvedTheme });
  };
  mediaQuery.addEventListener("change", handleMediaChange);

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      useThemeStore.read().syncFromExternal();
    }
  });
}
