import { buildHub, draftKit } from "kalki-ui-store";
import { Badge } from "kalki-ui/badge";
import { Button } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";

interface ColorHub {
  red: number;
  green: number;
  blue: number;
  saved: string[];
  setChannel: (channel: "red" | "green" | "blue", value: number) => void;
  saveSwatch: () => void;
}

const rgbToHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");

const useColorHub = buildHub<ColorHub>()(
  draftKit((patch) => ({
    red: 124,
    green: 58,
    blue: 237,
    saved: [],
    setChannel: (channel, value) =>
      patch((draft) => {
        draft[channel] = value;
      }),
    saveSwatch: () =>
      patch((draft) => {
        const hex = rgbToHex(draft.red, draft.green, draft.blue);
        draft.saved.push(hex);
        if (draft.saved.length > 6) {
          draft.saved.shift();
        }
      }),
  }))
);

function ColorSlider({
  channel,
  value,
  accent,
  onChange,
}: {
  channel: "red" | "green" | "blue";
  value: number;
  accent: string;
  onChange: (value: number) => void;
}) {
  const id = `color-${channel}`;
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="w-12 text-xs font-medium capitalize opacity-75">
        {channel}
      </label>
      <input
        id={id}
        type="range"
        min="0"
        max="255"
        value={value}
        style={{ accentColor: accent }}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        className="flex-1 cursor-pointer"
      />
      <span className="w-9 text-right font-mono text-xs tabular-nums">
        {value}
      </span>
    </div>
  );
}

function ColorPicker() {
  const red = useColorHub((s) => s.red);
  const green = useColorHub((s) => s.green);
  const blue = useColorHub((s) => s.blue);
  const saved = useColorHub((s) => s.saved);
  const setChannel = useColorHub((s) => s.setChannel);
  const saveSwatch = useColorHub((s) => s.saveSwatch);

  const hex = rgbToHex(red, green, blue);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Color Picker</CardTitle>
          <Badge variant="help" pill size="sm" className="font-mono">
            draftKit()
          </Badge>
        </div>
        <CardDescription>
          Mutate RGB channels and push/shift saved swatches directly inside a
          draft callback.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="flex h-24 w-full items-end justify-end rounded-lg border p-2 shadow-inner"
          style={{
            backgroundColor: `rgb(${red}, ${green}, ${blue})`,
            forcedColorAdjust: "none",
          }}
        >
          <Badge variant="light" pill size="sm" className="font-mono">
            {hex}
          </Badge>
        </div>

        <div className="space-y-2.5">
          <ColorSlider
            channel="red"
            value={red}
            accent="#ef4444"
            onChange={(v) => setChannel("red", v)}
          />
          <ColorSlider
            channel="green"
            value={green}
            accent="#10b981"
            onChange={(v) => setChannel("green", v)}
          />
          <ColorSlider
            channel="blue"
            value={blue}
            accent="#3b82f6"
            onChange={(v) => setChannel("blue", v)}
          />
        </div>

        <Button variant="help" size="md" block rounded onClick={saveSwatch}>
          Save Swatch ({hex})
        </Button>

        {saved.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium opacity-70">Saved Swatches</p>
            <div className="flex flex-wrap gap-2">
              {saved.map((color, index) => (
                <div
                  key={`${color}-${index}`}
                  className="h-8 w-8 rounded-lg border shadow-sm"
                  style={{ backgroundColor: color, forcedColorAdjust: "none" }}
                  title={color}
                />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default ColorPicker;
