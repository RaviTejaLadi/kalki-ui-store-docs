import { buildHub, usePick } from "kalki-ui-store";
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Counter</CardTitle>
          <Badge variant="primary" pill size="sm" className="font-mono">
            buildHub() + usePick()
          </Badge>
        </div>
        <CardDescription>
          Zero-Boundary reactive hub with flat-equal picked actions and reset via{" "}
          <Code variant="info">hub.baseline()</Code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center gap-3 pt-2">
        <Button variant="danger" size="md" rounded onClick={drop} aria-label="Decrease">
          <ButtonIcon>
            <Minus className="h-4 w-4" />
          </ButtonIcon>
        </Button>
        <span className="brand-gradient-text w-16 text-center font-mono text-4xl font-extrabold tabular-nums">
          {count}
        </span>
        <Button variant="success" size="md" rounded onClick={bump} aria-label="Increase">
          <ButtonIcon>
            <Plus className="h-4 w-4" />
          </ButtonIcon>
        </Button>
        <Button variant="outline" size="md" rounded onClick={reset} aria-label="Reset counter">
          <ButtonIcon>
            <RotateCcw className="h-4 w-4" />
          </ButtonIcon>
        </Button>
      </CardContent>
    </Card>
  );
}

export default Counter;
