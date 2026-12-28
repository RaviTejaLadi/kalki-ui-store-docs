import React, { useState } from "react";
import { buildHub, draftKit } from "kalki-ui-store";
import { CheckCircle2, Circle, ListTodo, Plus, Trash2 } from "lucide-react";
import { Badge } from "kalki-ui/badge";
import { Button, ButtonIcon } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "kalki-ui/empty";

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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Todo List</CardTitle>
          <Badge variant="help" pill size="sm" className="font-mono">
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
          <input
            type="text"
            className="k-input flex-1"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a task..."
            aria-label="New todo text"
          />
          <Button type="submit" variant="primary" size="md" aria-label="Add todo">
            <ButtonIcon>
              <Plus className="h-4 w-4" />
            </ButtonIcon>
          </Button>
        </form>

        {items.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <ListTodo className="h-6 w-6 text-violet-500" />
              </EmptyMedia>
              <EmptyTitle>No tasks yet</EmptyTitle>
              <EmptyDescription>Add your first task above.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 rounded-lg border px-2 py-1.5"
              >
                <Button
                  variant={item.done ? "success" : "ghost"}
                  size="xs"
                  rounded
                  onClick={() => toggle(item.id)}
                  aria-label={`Toggle ${item.text}`}
                >
                  <ButtonIcon>
                    {item.done ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </ButtonIcon>
                </Button>
                <span
                  className={
                    item.done
                      ? "flex-1 text-sm line-through opacity-50"
                      : "flex-1 text-sm"
                  }
                >
                  {item.text}
                </span>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => remove(item.id)}
                  aria-label={`Delete ${item.text}`}
                >
                  <ButtonIcon>
                    <Trash2 className="h-4 w-4 text-rose-500" />
                  </ButtonIcon>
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
