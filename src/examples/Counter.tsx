import { buildHub, usePick } from "kalki-ui-store";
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

interface CounterHub {
  count: number;
  bump: () => void;
  drop: () => void;
  reset: () => void;
}

const useCounterHub = buildHub<CounterHub>((patch, _read, hub) => ({
  count: 0,
  bump: () => patch((now) => ({ count: now.count + 1 })),
  drop: () => patch((now) => ({ count: now.count - 1 })),
  reset: () => patch(hub.baseline(), true),
}));

function Counter() {
  const { count, bump, drop, reset } = useCounterHub(
    usePick((s) => ({
      count: s.count,
      bump: s.bump,
      drop: s.drop,
      reset: s.reset,
    }))
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Counter</CardTitle>
          <Badge variant="secondary" className="font-mono">
            buildHub() + usePick()
          </Badge>
        </div>
        <CardDescription>
          Zero-Boundary reactive hub with flat-equal picked actions and reset via{" "}
          <code className="font-mono text-xs">hub.baseline()</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center gap-3 pt-2">
        <Button variant="outline" size="icon" onClick={drop} aria-label="Decrease">
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-16 text-center font-mono text-3xl font-bold tabular-nums">
          {count}
        </span>
        <Button variant="default" size="icon" onClick={bump} aria-label="Increase">
          <Plus className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={reset} aria-label="Reset counter">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

export default Counter;
