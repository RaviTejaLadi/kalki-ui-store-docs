import { buildHub, draftKit } from "kalki-ui-store";
import { Redo2, RotateCcw, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface EditorHub {
  past: string[];
  present: string;
  future: string[];
  write: (nextText: string) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
}

const INITIAL_TEXT = "Edit this note and use Undo / Redo to travel through snapshots.";

const useEditorHub = buildHub<EditorHub>()(
  draftKit((patch, _read, hub) => ({
    past: [],
    present: INITIAL_TEXT,
    future: [],
    write: (nextText) =>
      patch((draft) => {
        if (nextText === draft.present) return;
        draft.past.push(draft.present);
        if (draft.past.length > 30) draft.past.shift();
        draft.present = nextText;
        draft.future = [];
      }),
    undo: () =>
      patch((draft) => {
        const previous = draft.past.pop();
        if (previous === undefined) return;
        draft.future.unshift(draft.present);
        draft.present = previous;
      }),
    redo: () =>
      patch((draft) => {
        const next = draft.future.shift();
        if (next === undefined) return;
        draft.past.push(draft.present);
        draft.present = next;
      }),
    reset: () => patch(hub.baseline(), true),
  }))
);

function UndoRedoEditor() {
  const present = useEditorHub((s) => s.present);
  const pastCount = useEditorHub((s) => s.past.length);
  const futureCount = useEditorHub((s) => s.future.length);
  const write = useEditorHub((s) => s.write);
  const undo = useEditorHub((s) => s.undo);
  const redo = useEditorHub((s) => s.redo);
  const reset = useEditorHub((s) => s.reset);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Undo / Redo Editor</CardTitle>
          <Badge variant="outline" className="font-mono">
            draftKit() + baseline()
          </Badge>
        </div>
        <CardDescription>
          Snapshot history stack built purely in hub state with bounded history
          and instant reset.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={undo}
            disabled={pastCount === 0}
            className="gap-1.5"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo ({pastCount})
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={redo}
            disabled={futureCount === 0}
            className="gap-1.5"
          >
            <Redo2 className="h-3.5 w-3.5" />
            Redo ({futureCount})
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            className="ml-auto gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
        <Textarea
          value={present}
          onChange={(e) => write(e.target.value)}
          aria-label="Document editor with undo and redo"
          className="min-h-[120px] font-mono text-sm"
        />
      </CardContent>
      <CardFooter className="justify-between text-xs text-muted-foreground">
        <span>{present.length} characters</span>
        <span>{pastCount + futureCount + 1} snapshot(s) in stack</span>
      </CardFooter>
    </Card>
  );
}

export default UndoRedoEditor;
