import { buildHub, draftKit } from "kalki-ui-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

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
    red: 99,
    green: 102,
    blue: 241,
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
  onChange,
}: {
  channel: "red" | "green" | "blue";
  value: number;
  onChange: (value: number) => void;
}) {
  const id = `color-${channel}`;
  return (
    <div className="flex items-center gap-3">
      <Label htmlFor={id} className="w-12 capitalize text-muted-foreground">
        {channel}
      </Label>
      <input
        id={id}
        type="range"
        min="0"
        max="255"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        className="flex-1 cursor-pointer"
      />
      <span className="w-10 text-right font-mono text-xs tabular-nums">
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
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Color Picker</CardTitle>
          <Badge variant="outline" className="font-mono">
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
          className="flex h-24 w-full items-end justify-end rounded-md border p-2"
          style={{
            backgroundColor: `rgb(${red}, ${green}, ${blue})`,
            forcedColorAdjust: "none",
          }}
        >
          <Badge variant="secondary" className="font-mono">
            {hex}
          </Badge>
        </div>

        <div className="space-y-2.5">
          <ColorSlider
            channel="red"
            value={red}
            onChange={(v) => setChannel("red", v)}
          />
          <ColorSlider
            channel="green"
            value={green}
            onChange={(v) => setChannel("green", v)}
          />
          <ColorSlider
            channel="blue"
            value={blue}
            onChange={(v) => setChannel("blue", v)}
          />
        </div>

        <Button onClick={saveSwatch} className="w-full">
          Save Swatch ({hex})
        </Button>

        {saved.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              Saved Swatches
            </p>
            <div className="flex flex-wrap gap-2">
              {saved.map((color, index) => (
                <div
                  key={`${color}-${index}`}
                  className="h-8 w-8 rounded-md border"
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
