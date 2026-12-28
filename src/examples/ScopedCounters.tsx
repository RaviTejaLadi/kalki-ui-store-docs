import { buildScopedHub } from "kalki-ui-store";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { Badge } from "kalki-ui/badge";
import { Button, ButtonIcon } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";

interface QuotaState {
  label: string;
  seats: number;
  maxSeats: number;
  barColor: string;
  addSeat: () => void;
  removeSeat: () => void;
  reset: () => void;
}

const QuotaHub = buildScopedHub<QuotaState>((patch, _read, hub) => ({
  label: "Team",
  seats: 3,
  maxSeats: 10,
  barColor: "linear-gradient(90deg, #0071e3, #7c3aed)",
  addSeat: () =>
    patch((now) => ({ seats: Math.min(now.maxSeats, now.seats + 1) })),
  removeSeat: () => patch((now) => ({ seats: Math.max(1, now.seats - 1) })),
  reset: () => patch(hub.baseline(), true),
}));

function QuotaPanel() {
  const label = QuotaHub.useHub((s) => s.label);
  const seats = QuotaHub.useHub((s) => s.seats);
  const maxSeats = QuotaHub.useHub((s) => s.maxSeats);
  const barColor = QuotaHub.useHub((s) => s.barColor);
  const addSeat = QuotaHub.useHub((s) => s.addSeat);
  const removeSeat = QuotaHub.useHub((s) => s.removeSeat);
  const reset = QuotaHub.useHub((s) => s.reset);

  return (
    <div className="space-y-3 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">{label}</span>
        <Badge variant="info" pill size="sm" className="font-mono">
          {seats} / {maxSeats} seats
        </Badge>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="xs"
          rounded
          onClick={removeSeat}
          aria-label={`Remove seat from ${label}`}
        >
          <ButtonIcon>
            <Minus className="h-3.5 w-3.5" />
          </ButtonIcon>
        </Button>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${(seats / maxSeats) * 100}%`,
              background: barColor,
            }}
          />
        </div>
        <Button
          variant="primary"
          size="xs"
          rounded
          onClick={addSeat}
          aria-label={`Add seat to ${label}`}
        >
          <ButtonIcon>
            <Plus className="h-3.5 w-3.5" />
          </ButtonIcon>
        </Button>
        <Button
          variant="ghost"
          size="xs"
          rounded
          onClick={reset}
          aria-label={`Reset ${label}`}
        >
          <ButtonIcon>
            <RotateCcw className="h-3.5 w-3.5" />
          </ButtonIcon>
        </Button>
      </div>
    </div>
  );
}

function ScopedCounters() {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Isolated Scoped Hubs</CardTitle>
          <Badge variant="primary" pill size="sm" className="font-mono">
            buildScopedHub()
          </Badge>
        </div>
        <CardDescription>
          Each <Code variant="warning">&lt;Boundary seed=...&gt;</Code> creates an
          independent hub instance for SSR and reusable widgets.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <QuotaHub.Boundary
          seed={{
            label: "Workspace A",
            seats: 2,
            maxSeats: 8,
            barColor: "linear-gradient(90deg, #0071e3, #06b6d4)",
          }}
        >
          <QuotaPanel />
        </QuotaHub.Boundary>
        <QuotaHub.Boundary
          seed={{
            label: "Workspace B",
            seats: 6,
            maxSeats: 12,
            barColor: "linear-gradient(90deg, #7c3aed, #ec4899)",
          }}
        >
          <QuotaPanel />
        </QuotaHub.Boundary>
      </CardContent>
    </Card>
  );
}

export default ScopedCounters;
