import React, { useState } from "react";
import { buildHub, draftKit } from "kalki-ui-store";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface TodoItem {
  id: number;
  text: string;
  done: boolean;
}

interface TodoHub {
  items: TodoItem[];
  add: (text: string) => void;
  toggle: (id: number) => void;
  remove: (id: number) => void;
}

const useTodoHub = buildHub<TodoHub>()(
  draftKit((patch) => ({
    items: [],
    add: (text) =>
      patch((draft) => {
        draft.items.push({ id: Date.now(), text, done: false });
      }),
    toggle: (id) =>
      patch((draft) => {
        const match = draft.items.find((t) => t.id === id);
        if (match) match.done = !match.done;
      }),
    remove: (id) =>
      patch((draft) => {
        draft.items = draft.items.filter((t) => t.id !== id);
      }),
  }))
);

function TodoList() {
  const [text, setText] = useState("");
  const items = useTodoHub((s) => s.items);
  const add = useTodoHub((s) => s.add);
  const toggle = useTodoHub((s) => s.toggle);
  const remove = useTodoHub((s) => s.remove);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      add(text.trim());
      setText("");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Todo List</CardTitle>
          <Badge variant="outline" className="font-mono">
            draftKit()
          </Badge>
        </div>
        <CardDescription>
          Direct array push, toggle, and filter updates backed by the built-in
          copy-on-write engine.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a task..."
            aria-label="New todo text"
          />
          <Button type="submit" size="icon" aria-label="Add todo">
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        {items.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-3">
            No tasks yet — add one above.
          </p>
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 rounded-md border px-2 py-1.5"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  onClick={() => toggle(item.id)}
                  aria-label={`Toggle ${item.text}`}
                >
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
                <span
                  className={
                    item.done
                      ? "flex-1 text-sm line-through text-muted-foreground"
                      : "flex-1 text-sm"
                  }
                >
                  {item.text}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => remove(item.id)}
                  aria-label={`Delete ${item.text}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default TodoList;
