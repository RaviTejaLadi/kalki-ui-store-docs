import { buildHub, inspectKit, jsonAdapter, saveKit } from "kalki-ui-store";
import { Moon, Sun } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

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
        isDarkPreview: false,
        accentHex: "#3f3f46",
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
  return (r * 299 + g * 587 + b * 114) / 1000 > 155 ? "#09090b" : "#fafafa";
}

function ThemeSwitch() {
  const isDarkPreview = usePrefsPreviewHub((s) => s.isDarkPreview);
  const accentHex = usePrefsPreviewHub((s) => s.accentHex);
  const togglePreview = usePrefsPreviewHub((s) => s.togglePreview);
  const setAccentHex = usePrefsPreviewHub((s) => s.setAccentHex);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Saved Preferences</CardTitle>
          <Badge variant="outline" className="font-mono">
            saveKit() + inspectKit()
          </Badge>
        </div>
        <CardDescription>
          Reload the page — your toggle and swatch color stay saved in{" "}
          <code className="font-mono text-xs">localStorage</code> via{" "}
          <code className="font-mono text-xs">saveKit()</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between rounded-md border p-3">
          <Label
            htmlFor="preview-dark-switch"
            className="flex items-center gap-2 cursor-pointer"
          >
            {isDarkPreview ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
            Dark preview surface
          </Label>
          <Switch
            id="preview-dark-switch"
            checked={isDarkPreview}
            onCheckedChange={togglePreview}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="accent-hex-input">Accent swatch color</Label>
          <Input
            id="accent-hex-input"
            type="color"
            value={accentHex}
            onChange={(e) => setAccentHex(e.target.value)}
            className="h-10 cursor-pointer p-1"
          />
        </div>

        <div
          className="rounded-md border p-4 text-sm flex items-center justify-between"
          style={{
            backgroundColor: isDarkPreview ? "#18181b" : "#f4f4f5",
            color: isDarkPreview ? "#fafafa" : "#18181b",
          }}
        >
          <span>
            {isDarkPreview ? "Dark surface preview" : "Light surface preview"}
          </span>
          <Badge
            style={{
              backgroundColor: accentHex,
              color: getContrastColor(accentHex),
            }}
          >
            {accentHex}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export default ThemeSwitch;
