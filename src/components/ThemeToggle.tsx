import { Monitor, Moon, Sun } from "lucide-react";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "kalki-ui/dropdown";
import { useThemeStore, type ThemeMode } from "@/lib/theme";

export function ThemeToggle() {
  const mode = useThemeStore((s) => s.mode);
  const systemTheme = useThemeStore((s) => s.systemTheme);
  const resolvedTheme = useThemeStore((s) => s.resolvedTheme);
  const setMode = useThemeStore((s) => s.setMode);

  const label =
    mode === "system"
      ? `System (${systemTheme === "dark" ? "Dark" : "Light"})`
      : mode === "dark"
        ? "Dark"
        : "Light";

  return (
    <Dropdown
      value={mode}
      onValueChange={(next) => setMode(next as ThemeMode)}
      className="w-auto"
    >
      <DropdownTrigger
        aria-label={`Change theme (currently ${label})`}
        className="flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium"
      >
        {resolvedTheme === "dark" ? (
          <Moon className="h-3.5 w-3.5 text-purple-400" />
        ) : (
          <Sun className="h-3.5 w-3.5 text-amber-500" />
        )}
        <span className="hidden sm:inline">{mode === "system" ? "Auto" : label}</span>
      </DropdownTrigger>
      <DropdownContent className="min-w-[165px]">
        <DropdownLabel>Appearance</DropdownLabel>
        <DropdownSeparator />
        <DropdownItem value="light">
          <span className="flex items-center gap-2">
            <Sun className="h-3.5 w-3.5 text-amber-500" />
            Light
          </span>
        </DropdownItem>
        <DropdownItem value="dark">
          <span className="flex items-center gap-2">
            <Moon className="h-3.5 w-3.5 text-purple-400" />
            Dark
          </span>
        </DropdownItem>
        <DropdownItem value="system">
          <span className="flex items-center gap-2">
            <Monitor className="h-3.5 w-3.5 text-sky-500" />
            System ({systemTheme === "dark" ? "Dark" : "Light"})
          </span>
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
