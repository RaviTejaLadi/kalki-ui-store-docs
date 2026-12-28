import { buildHub, inspectKit, jsonAdapter, saveKit } from "kalki-ui-store";
import { Moon, Sun } from "lucide-react";
import { Badge } from "kalki-ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";
import { Toggle } from "kalki-ui/toggle";

interface PrefsPreviewHub {
  isDarkPreview: boolean;
  accentHex: string;
  togglePreview: () => void;
  setAccentHex: (hex: string) => void;
}

const usePrefsPreviewHub = buildHub<PrefsPreviewHub>()(
  inspectKit(
    saveKit(
      (patch) => ({
        isDarkPreview: true,
        accentHex: "#7c3aed",
        togglePreview: () =>
          patch(
            (now) => ({ isDarkPreview: !now.isDarkPreview }),
            false,
            "prefsPreview/toggle"
          ),
        setAccentHex: (accentHex) =>
          patch({ accentHex }, false, "prefsPreview/setAccent"),
      }),
      {
        key: "kalki-docs-prefs-preview",
        driver: jsonAdapter(() => localStorage),
        pick: (s) => ({
          isDarkPreview: s.isDarkPreview,
          accentHex: s.accentHex,
        }),
      }
    ),
    { label: "PrefsPreviewHub" }
  )
);

function getContrastColor(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155 ? "#0f172a" : "#ffffff";
}

function ThemeSwitch() {
  const isDarkPreview = usePrefsPreviewHub((s) => s.isDarkPreview);
  const accentHex = usePrefsPreviewHub((s) => s.accentHex);
  const togglePreview = usePrefsPreviewHub((s) => s.togglePreview);
  const setAccentHex = usePrefsPreviewHub((s) => s.setAccentHex);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Saved Preferences</CardTitle>
          <Badge variant="warning" pill size="sm" className="font-mono">
            saveKit() + inspectKit()
          </Badge>
        </div>
        <CardDescription>
          Reload the page — your toggle and swatch stay saved in{" "}
          <Code variant="warning">localStorage</Code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border p-3">
          <span className="flex items-center gap-2 text-sm font-medium">
            {isDarkPreview ? (
              <Moon className="h-4 w-4 text-purple-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
            Preview surface
          </span>
          <Toggle
            pressed={isDarkPreview}
            onPressedChange={togglePreview}
            variant="outline"
            size="sm"
          >
            {isDarkPreview ? "Dark" : "Light"}
          </Toggle>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="accent-hex-input" className="text-xs font-medium opacity-80">
            Accent swatch color
          </label>
          <input
            id="accent-hex-input"
            type="color"
            value={accentHex}
            onChange={(e) => setAccentHex(e.target.value)}
            className="k-input h-10 cursor-pointer p-1"
          />
        </div>

        <div
          className="flex items-center justify-between rounded-lg border p-4 text-sm font-medium"
          style={{
            backgroundColor: isDarkPreview ? "#0f172a" : "#f1f5f9",
            color: isDarkPreview ? "#f8fafc" : "#0f172a",
            forcedColorAdjust: "none",
          }}
        >
          <span>
            {isDarkPreview ? "Dark surface preview" : "Light surface preview"}
          </span>
          <span
            className="rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold"
            style={{
              backgroundColor: accentHex,
              color: getContrastColor(accentHex),
            }}
          >
            {accentHex}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default ThemeSwitch;
