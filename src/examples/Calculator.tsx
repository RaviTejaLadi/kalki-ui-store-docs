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
import { Code } from "kalki-ui/code";

const compute = (a: number, b: number, op: string): number => {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? 0 : a / b;
    default: return b;
  }
};

interface CalculatorHub {
  display: string;
  previous: number | null;
  operator: string | null;
  awaitingOperand: boolean;
  pressDigit: (digit: number) => void;
  pressOperator: (op: string) => void;
  evaluate: () => void;
  clear: () => void;
}

const useCalculatorHub = buildHub<CalculatorHub>()(
  draftKit((patch, _read, hub) => ({
    display: "0",
    previous: null,
    operator: null,
    awaitingOperand: false,
    pressDigit: (digit) =>
      patch((draft) => {
        if (draft.awaitingOperand) {
          draft.display = String(digit);
          draft.awaitingOperand = false;
          return;
        }
        draft.display =
          draft.display === "0" ? String(digit) : draft.display + digit;
      }),
    pressOperator: (op) =>
      patch((draft) => {
        const current = parseFloat(draft.display);
        if (draft.previous === null) {
          draft.previous = current;
        } else if (draft.operator) {
          const result = compute(draft.previous, current, draft.operator);
          draft.display = String(result);
          draft.previous = result;
        }
        draft.awaitingOperand = true;
        draft.operator = op;
      }),
    evaluate: () =>
      patch((draft) => {
        if (draft.previous === null || draft.operator === null) return;
        draft.display = String(
          compute(draft.previous, parseFloat(draft.display), draft.operator)
        );
        draft.previous = null;
        draft.operator = null;
        draft.awaitingOperand = true;
      }),
    clear: () => patch(hub.baseline(), true),
  }))
);

function Calculator() {
  const display = useCalculatorHub((s) => s.display);
  const pressDigit = useCalculatorHub((s) => s.pressDigit);
  const pressOperator = useCalculatorHub((s) => s.pressOperator);
  const evaluate = useCalculatorHub((s) => s.evaluate);
  const clear = useCalculatorHub((s) => s.clear);

  const keys: Array<{
    label: string;
    value: number | string;
    variant: "outline" | "info" | "primary" | "danger";
  }> = [
    { label: "7", value: 7, variant: "outline" },
    { label: "8", value: 8, variant: "outline" },
    { label: "9", value: 9, variant: "outline" },
    { label: "/", value: "/", variant: "info" },
    { label: "4", value: 4, variant: "outline" },
    { label: "5", value: 5, variant: "outline" },
    { label: "6", value: 6, variant: "outline" },
    { label: "*", value: "*", variant: "info" },
    { label: "1", value: 1, variant: "outline" },
    { label: "2", value: 2, variant: "outline" },
    { label: "3", value: 3, variant: "outline" },
    { label: "-", value: "-", variant: "info" },
    { label: "0", value: 0, variant: "outline" },
    { label: "C", value: "C", variant: "danger" },
    { label: "=", value: "=", variant: "primary" },
    { label: "+", value: "+", variant: "info" },
  ];

  const handleKey = (value: number | string) => {
    if (typeof value === "number") pressDigit(value);
    else if (value === "C") clear();
    else if (value === "=") evaluate();
    else pressOperator(value);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Calculator</CardTitle>
          <Badge variant="help" pill size="sm" className="font-mono">
            draftKit() + baseline()
          </Badge>
        </div>
        <CardDescription>
          Arithmetic state machine with instant{" "}
          <Code variant="primary">hub.baseline()</Code> reset.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="brand-gradient-text rounded-lg border px-4 py-3 text-right font-mono text-3xl font-bold tabular-nums">
          {display}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {keys.map((key) => (
            <Button
              key={key.label}
              variant={key.variant}
              size="md"
              className="font-mono text-base"
              onClick={() => handleKey(key.value)}
            >
              {key.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default Calculator;
