import { buildScopedHub } from "kalki-ui-store";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface QuotaState {
  label: string;
  seats: number;
  maxSeats: number;
  addSeat: () => void;
  removeSeat: () => void;
  reset: () => void;
}

const QuotaHub = buildScopedHub<QuotaState>((patch, _read, hub) => ({
  label: "Team",
  seats: 3,
  maxSeats: 10,
  addSeat: () =>
    patch((now) => ({ seats: Math.min(now.maxSeats, now.seats + 1) })),
  removeSeat: () => patch((now) => ({ seats: Math.max(1, now.seats - 1) })),
  reset: () => patch(hub.baseline(), true),
}));

function QuotaPanel() {
  const label = QuotaHub.useHub((s) => s.label);
  const seats = QuotaHub.useHub((s) => s.seats);
  const maxSeats = QuotaHub.useHub((s) => s.maxSeats);
  const addSeat = QuotaHub.useHub((s) => s.addSeat);
  const removeSeat = QuotaHub.useHub((s) => s.removeSeat);
  const reset = QuotaHub.useHub((s) => s.reset);

  return (
    <div className="rounded-md border bg-muted/30 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <Badge variant="outline" className="font-mono text-xs">
          {seats} / {maxSeats} seats
        </Badge>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={removeSeat}
          aria-label={`Remove seat from ${label}`}
        >
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${(seats / maxSeats) * 100}%` }}
          />
        </div>
        <Button
          variant="default"
          size="icon"
          className="h-8 w-8"
          onClick={addSeat}
          aria-label={`Add seat to ${label}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={reset}
          aria-label={`Reset ${label}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

function ScopedCounters() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Isolated Scoped Hubs</CardTitle>
          <Badge variant="secondary" className="font-mono">
            buildScopedHub()
          </Badge>
        </div>
        <CardDescription>
          Each <code className="font-mono text-xs">&lt;Boundary seed=...&gt;</code>{" "}
          creates an independent hub instance — ideal for SSR and reusable
          widgets.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <QuotaHub.Boundary seed={{ label: "Workspace A", seats: 2, maxSeats: 8 }}>
          <QuotaPanel />
        </QuotaHub.Boundary>
        <QuotaHub.Boundary seed={{ label: "Workspace B", seats: 6, maxSeats: 12 }}>
          <QuotaPanel />
        </QuotaHub.Boundary>
      </CardContent>
    </Card>
  );
}

export default ScopedCounters;
