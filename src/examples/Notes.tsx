import React, { useState } from "react";
import { buildHub, draftKit } from "kalki-ui-store";
import { PenSquare, Save, Trash2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";

interface NoteItem {
  id: number;
  title: string;
  content: string;
  createdAt: string;
}

interface NotesHub {
  notes: NoteItem[];
  editingId: number | null;
  addNote: (title: string, content: string) => void;
  updateNote: (id: number, title: string, content: string) => void;
  deleteNote: (id: number) => void;
  selectNote: (id: number | null) => void;
}

const useNotesHub = buildHub<NotesHub>()(
  draftKit((patch) => ({
    notes: [],
    editingId: null,
    addNote: (title, content) =>
      patch((draft) => {
        draft.notes.push({
          id: Date.now(),
          title,
          content,
          createdAt: new Date().toISOString(),
        });
      }),
    updateNote: (id, title, content) =>
      patch((draft) => {
        const match = draft.notes.find((n) => n.id === id);
        if (match) {
          match.title = title;
          match.content = content;
        }
      }),
    deleteNote: (id) =>
      patch((draft) => {
        draft.notes = draft.notes.filter((n) => n.id !== id);
        if (draft.editingId === id) {
          draft.editingId = null;
        }
      }),
    selectNote: (id) =>
      patch((draft) => {
        draft.editingId = id;
      }),
  }))
);

function Notes() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const notes = useNotesHub((s) => s.notes);
  const editingId = useNotesHub((s) => s.editingId);
  const addNote = useNotesHub((s) => s.addNote);
  const updateNote = useNotesHub((s) => s.updateNote);
  const deleteNote = useNotesHub((s) => s.deleteNote);
  const selectNote = useNotesHub((s) => s.selectNote);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && content.trim()) {
      if (editingId) {
        updateNote(editingId, title.trim(), content.trim());
      } else {
        addNote(title.trim(), content.trim());
      }
      setTitle("");
      setContent("");
      selectNote(null);
    }
  };

  const handleEdit = (note: NoteItem) => {
    setTitle(note.title);
    setContent(note.content);
    selectNote(note.id);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Notes</CardTitle>
          <Badge variant="outline" className="font-mono">
            draftKit()
          </Badge>
        </div>
        <CardDescription>
          Full create, edit, select, and delete workflow inside one compact hub.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-2">
          <Input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            aria-label="Note title"
          />
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Note content..."
            aria-label="Note content"
            className="min-h-[84px]"
          />
          <Button type="submit" className="w-full gap-2">
            <Save className="h-4 w-4" />
            {editingId ? "Update Note" : "Add Note"}
          </Button>
        </form>

        {notes.length > 0 && (
          <div className="space-y-2">
            {notes.map((note) => (
              <div key={note.id} className="rounded-md border p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-medium text-sm truncate">{note.title}</h4>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleEdit(note)}
                      aria-label={`Edit ${note.title}`}
                    >
                      <PenSquare className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteNote(note.id)}
                      aria-label={`Delete ${note.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{note.content}</p>
                <p className="text-[11px] text-muted-foreground">
                  {new Date(note.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default Notes;
