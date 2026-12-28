import { useEffect } from "react";
import { buildHub } from "kalki-ui-store";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Badge } from "kalki-ui/badge";
import { Button, ButtonIcon, ButtonText } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";

interface TimerHub {
  seconds: number;
  running: boolean;
  tick: () => void;
  toggle: () => void;
  reset: () => void;
}

const useTimerHub = buildHub<TimerHub>((patch) => ({
  seconds: 0,
  running: false,
  tick: () => patch((now) => ({ seconds: now.seconds + 1 })),
  toggle: () => patch((now) => ({ running: !now.running })),
  reset: () => patch({ seconds: 0, running: false }),
}));

function Timer() {
  const seconds = useTimerHub((s) => s.seconds);
  const running = useTimerHub((s) => s.running);
  const tick = useTimerHub((s) => s.tick);
  const toggle = useTimerHub((s) => s.toggle);
  const reset = useTimerHub((s) => s.reset);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [running, tick]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Timer</CardTitle>
          <Badge variant="primary" pill size="sm" className="font-mono">
            buildHub()
          </Badge>
        </div>
        <CardDescription>
          Stable method references keep <Code variant="info">useEffect</Code>{" "}
          intervals clean with no stale closures.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 pt-2">
        <div className="brand-gradient-text font-mono text-5xl font-extrabold tabular-nums tracking-tight">
          {formatTime(seconds)}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={running ? "danger" : "success"}
            size="md"
            rounded
            onClick={toggle}
          >
            <ButtonIcon>
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </ButtonIcon>
            <ButtonText>{running ? "Pause" : "Start"}</ButtonText>
          </Button>
          <Button variant="outline" size="md" rounded onClick={reset} aria-label="Reset timer">
            <ButtonIcon>
              <RotateCcw className="h-4 w-4" />
            </ButtonIcon>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default Timer;
