import { useEffect } from "react";
import { buildHub } from "kalki-ui-store";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Timer</CardTitle>
          <Badge variant="secondary" className="font-mono">
            buildHub()
          </Badge>
        </div>
        <CardDescription>
          Stable method references work cleanly inside{" "}
          <code className="font-mono text-xs">useEffect</code> intervals with no
          stale closures.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 pt-2">
        <div className="font-mono text-5xl font-bold tabular-nums tracking-tight">
          {formatTime(seconds)}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={running ? "destructive" : "default"}
            onClick={toggle}
            className="gap-2"
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Start
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={reset}
            aria-label="Reset timer"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default Timer;
