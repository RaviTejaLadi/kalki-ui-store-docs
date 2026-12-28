export const exampleCodeSnippets = {
  counter: `import { buildHub, usePick } from "kalki-ui-store";

interface CounterHub {
  count: number;
  bump: () => void;
  drop: () => void;
  reset: () => void;
}

// Create a reactive hub — zero Provider required
const useCounterHub = buildHub<CounterHub>((patch, _read, hub) => ({
  count: 0,
  bump: () => patch((now) => ({ count: now.count + 1 })),
  drop: () => patch((now) => ({ count: now.count - 1 })),
  // Restore exact initial snapshot (methods included)
  reset: () => patch(hub.baseline(), true),
}));

export function Counter() {
  // usePick memoizes multi-field lenses with flat structural equality
  const { count, bump, drop, reset } = useCounterHub(
    usePick((s) => ({
      count: s.count,
      bump: s.bump,
      drop: s.drop,
      reset: s.reset,
    }))
  );

  return (
    <div>
      <button onClick={drop}>-</button>
      <span>{count}</span>
      <button onClick={bump}>+</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}`,

  todos: `import { useState } from "react";
import { buildHub, draftKit } from "kalki-ui-store";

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

// draftKit lets you mutate drafts directly with immutable output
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

export function TodoList() {
  const [text, setText] = useState("");
  const items = useTodoHub((s) => s.items);
  const add = useTodoHub((s) => s.add);
  const toggle = useTodoHub((s) => s.toggle);
  const remove = useTodoHub((s) => s.remove);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    add(text.trim());
    setText("");
  };

  return (
    <div>
      <form onSubmit={onSubmit}>
        <input value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button onClick={() => toggle(item.id)}>
              {item.done ? "✓" : "○"} {item.text}
            </button>
            <button onClick={() => remove(item.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}`,

  cart: `import { buildHub, draftKit, memoLens } from "kalki-ui-store";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface CartHub {
  items: CartItem[];
  bumpQty: (id: number) => void;
  dropQty: (id: number) => void;
  remove: (id: number) => void;
}

const useCartHub = buildHub<CartHub>()(
  draftKit((patch) => ({
    items: [
      { id: 1, name: "Mechanical Keyboard", price: 89.99, quantity: 1 },
      { id: 2, name: "USB-C Hub", price: 34.99, quantity: 1 },
    ],
    bumpQty: (id) =>
      patch((draft) => {
        const match = draft.items.find((i) => i.id === id);
        if (match) match.quantity += 1;
      }),
    dropQty: (id) =>
      patch((draft) => {
        const match = draft.items.find((i) => i.id === id);
        if (match && match.quantity > 1) match.quantity -= 1;
      }),
    remove: (id) =>
      patch((draft) => {
        draft.items = draft.items.filter((i) => i.id !== id);
      }),
  }))
);

// memoLens caches derived totals and recomputes only when items changes
const totalLens = memoLens(
  (s: CartHub) => s.items,
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

export function ShoppingCart() {
  const items = useCartHub((s) => s.items);
  const total = useCartHub(totalLens);
  const bumpQty = useCartHub((s) => s.bumpQty);
  const dropQty = useCartHub((s) => s.dropQty);
  const remove = useCartHub((s) => s.remove);

  return (
    <div>
      {items.map((item) => (
        <div key={item.id}>
          <span>{item.name} (\${item.price.toFixed(2)})</span>
          <button onClick={() => dropQty(item.id)}>-</button>
          <span>{item.quantity}</span>
          <button onClick={() => bumpQty(item.id)}>+</button>
          <button onClick={() => remove(item.id)}>Remove</button>
        </div>
      ))}
      <p>Total: \${total.toFixed(2)}</p>
    </div>
  );
}`,

  theme: `import { buildHub, inspectKit, jsonAdapter, saveKit } from "kalki-ui-store";

interface PrefsPreviewHub {
  isDarkPreview: boolean;
  accentHex: string;
  togglePreview: () => void;
  setAccentHex: (hex: string) => void;
}

// Curried buildHub<T>()(...) keeps full inference across stacked plugins
const usePrefsPreviewHub = buildHub<PrefsPreviewHub>()(
  inspectKit(
    saveKit(
      (patch) => ({
        isDarkPreview: false,
        accentHex: "#3f3f46",
        togglePreview: () =>
          patch(
            (now) => ({ isDarkPreview: !now.isDarkPreview }),
            false,
            "prefsPreview/toggle" // Shown in DevTools
          ),
        setAccentHex: (accentHex) =>
          patch({ accentHex }, false, "prefsPreview/setAccent"),
      }),
      {
        key: "kalki-docs-prefs-preview",
        driver: jsonAdapter(() => localStorage),
        // Save only data fields — methods stay intact on restore
        pick: (s) => ({
          isDarkPreview: s.isDarkPreview,
          accentHex: s.accentHex,
        }),
      }
    ),
    { label: "PrefsPreviewHub" }
  )
);

export function ThemeSwitch() {
  const isDarkPreview = usePrefsPreviewHub((s) => s.isDarkPreview);
  const accentHex = usePrefsPreviewHub((s) => s.accentHex);
  const togglePreview = usePrefsPreviewHub((s) => s.togglePreview);
  const setAccentHex = usePrefsPreviewHub((s) => s.setAccentHex);

  return (
    <div>
      <button onClick={togglePreview}>
        {isDarkPreview ? "Dark" : "Light"}
      </button>
      <input
        type="color"
        value={accentHex}
        onChange={(e) => setAccentHex(e.target.value)}
      />
    </div>
  );
}`,

  profile: `import { buildCore, draftKit, useHub } from "kalki-ui-store";

interface ProfileCore {
  name: string;
  email: string;
  phone: string;
  editing: boolean;
  setField: (field: "name" | "email" | "phone", value: string) => void;
  toggleEditing: () => void;
}

// buildCore creates a framework-free core usable in services AND React
const profileCore = buildCore<ProfileCore>()(
  draftKit((patch) => ({
    name: "John Doe",
    email: "john@example.com",
    phone: "(555) 123-4567",
    editing: false,
    setField: (field, value) =>
      patch((draft) => {
        draft[field] = value;
      }),
    toggleEditing: () =>
      patch((draft) => {
        draft.editing = !draft.editing;
      }),
  }))
);

export function UserProfile() {
  const profile = useHub(profileCore);

  return (
    <div>
      {profile.editing ? (
        <>
          <input
            value={profile.name}
            onChange={(e) => profile.setField("name", e.target.value)}
          />
          <input
            value={profile.email}
            onChange={(e) => profile.setField("email", e.target.value)}
          />
          <input
            value={profile.phone}
            onChange={(e) => profile.setField("phone", e.target.value)}
          />
        </>
      ) : (
        <>
          <p>{profile.name}</p>
          <p>{profile.email}</p>
          <p>{profile.phone}</p>
        </>
      )}
      <button onClick={profile.toggleEditing}>
        {profile.editing ? "Save Profile" : "Edit Profile"}
      </button>
    </div>
  );
}`,

  timer: `import { useEffect } from "react";
import { buildHub } from "kalki-ui-store";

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

export function Timer() {
  const seconds = useTimerHub((s) => s.seconds);
  const running = useTimerHub((s) => s.running);
  // Method references are stable — safe in useEffect dependencies
  const tick = useTimerHub((s) => s.tick);
  const toggle = useTimerHub((s) => s.toggle);
  const reset = useTimerHub((s) => s.reset);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [running, tick]);

  return (
    <div>
      <span>{seconds}s</span>
      <button onClick={toggle}>{running ? "Pause" : "Start"}</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}`,

  notes: `import { useState } from "react";
import { buildHub, draftKit } from "kalki-ui-store";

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
        if (draft.editingId === id) draft.editingId = null;
      }),
    selectNote: (id) =>
      patch((draft) => {
        draft.editingId = id;
      }),
  }))
);

export function Notes() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const notes = useNotesHub((s) => s.notes);
  const editingId = useNotesHub((s) => s.editingId);
  const addNote = useNotesHub((s) => s.addNote);
  const updateNote = useNotesHub((s) => s.updateNote);
  const selectNote = useNotesHub((s) => s.selectNote);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (editingId) updateNote(editingId, title, content);
    else addNote(title, content);
    setTitle("");
    setContent("");
    selectNote(null);
  };

  return (
    <form onSubmit={onSubmit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea value={content} onChange={(e) => setContent(e.target.value)} />
      <button type="submit">{editingId ? "Update Note" : "Add Note"}</button>
      {notes.map((note) => (
        <div key={note.id}>
          <h4>{note.title}</h4>
          <p>{note.content}</p>
        </div>
      ))}
    </form>
  );
}`,

  tabs: `import { buildHub, draftKit } from "kalki-ui-store";

interface TabsHub {
  tabs: Array<{ id: string; title: string; content: string }>;
  activeId: string;
  setActiveId: (id: string) => void;
}

const useTabsHub = buildHub<TabsHub>()(
  draftKit((patch) => ({
    tabs: [
      { id: "overview", title: "Overview", content: "Overview content..." },
      { id: "drafts", title: "Drafts", content: "Drafts content..." },
      { id: "sharing", title: "Sharing", content: "Sharing content..." },
    ],
    activeId: "overview",
    setActiveId: (id) =>
      patch((draft) => {
        draft.activeId = id; // Structural sharing preserves draft.tabs
      }),
  }))
);

export function ControlledTabs() {
  const tabs = useTabsHub((s) => s.tabs);
  const activeId = useTabsHub((s) => s.activeId);
  const setActiveId = useTabsHub((s) => s.setActiveId);
  const active = tabs.find((t) => t.id === activeId);

  return (
    <div>
      <div>
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveId(tab.id)}>
            {tab.title}
          </button>
        ))}
      </div>
      <p>{active?.content}</p>
    </div>
  );
}`,

  calculator: `import { buildHub, draftKit } from "kalki-ui-store";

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

export function Calculator() {
  const display = useCalculatorHub((s) => s.display);
  const pressDigit = useCalculatorHub((s) => s.pressDigit);
  const pressOperator = useCalculatorHub((s) => s.pressOperator);
  const evaluate = useCalculatorHub((s) => s.evaluate);
  const clear = useCalculatorHub((s) => s.clear);

  return (
    <div>
      <div>{display}</div>
      <button onClick={() => pressDigit(7)}>7</button>
      <button onClick={() => pressOperator("+")}>+</button>
      <button onClick={evaluate}>=</button>
      <button onClick={clear}>C</button>
    </div>
  );
}`,

  colorPicker: `import { buildHub, draftKit } from "kalki-ui-store";

interface ColorHub {
  red: number;
  green: number;
  blue: number;
  saved: string[];
  setChannel: (channel: "red" | "green" | "blue", value: number) => void;
  saveSwatch: () => void;
}

const rgbToHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");

const useColorHub = buildHub<ColorHub>()(
  draftKit((patch) => ({
    red: 99,
    green: 102,
    blue: 241,
    saved: [],
    setChannel: (channel, value) =>
      patch((draft) => {
        draft[channel] = value;
      }),
    saveSwatch: () =>
      patch((draft) => {
        const hex = rgbToHex(draft.red, draft.green, draft.blue);
        draft.saved.push(hex);
        if (draft.saved.length > 6) draft.saved.shift();
      }),
  }))
);

export function ColorPicker() {
  const red = useColorHub((s) => s.red);
  const green = useColorHub((s) => s.green);
  const blue = useColorHub((s) => s.blue);
  const setChannel = useColorHub((s) => s.setChannel);
  const saveSwatch = useColorHub((s) => s.saveSwatch);
  const hex = rgbToHex(red, green, blue);

  return (
    <div>
      <div style={{ backgroundColor: hex }}>{hex}</div>
      <input
        type="range"
        min={0}
        max={255}
        value={red}
        onChange={(e) => setChannel("red", Number(e.target.value))}
      />
      <button onClick={saveSwatch}>Save Swatch</button>
    </div>
  );
}`,

  undoRedo: `import { buildHub, draftKit } from "kalki-ui-store";

interface EditorHub {
  past: string[];
  present: string;
  future: string[];
  write: (nextText: string) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
}

const useEditorHub = buildHub<EditorHub>()(
  draftKit((patch, _read, hub) => ({
    past: [],
    present: "Edit this note and use Undo / Redo to travel through snapshots.",
    future: [],
    write: (nextText) =>
      patch((draft) => {
        if (nextText === draft.present) return;
        draft.past.push(draft.present);
        if (draft.past.length > 30) draft.past.shift(); // Bounded history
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

export function UndoRedoEditor() {
  const present = useEditorHub((s) => s.present);
  const canUndo = useEditorHub((s) => s.past.length > 0);
  const canRedo = useEditorHub((s) => s.future.length > 0);
  const write = useEditorHub((s) => s.write);
  const undo = useEditorHub((s) => s.undo);
  const redo = useEditorHub((s) => s.redo);

  return (
    <div>
      <button onClick={undo} disabled={!canUndo}>Undo</button>
      <button onClick={redo} disabled={!canRedo}>Redo</button>
      <textarea value={present} onChange={(e) => write(e.target.value)} />
    </div>
  );
}`,

  asyncSearch: `import { useEffect } from "react";
import { buildHub } from "kalki-ui-store";

interface Member {
  id: number;
  name: string;
  role: string;
}

let latestReqId = 0;

interface SearchHub {
  query: string;
  results: Member[];
  status: "idle" | "loading" | "error";
  error: string | null;
  setQuery: (query: string) => void;
  runSearch: (term: string) => Promise<void>;
}

const useSearchHub = buildHub<SearchHub>((patch) => ({
  query: "",
  results: [],
  status: "idle",
  error: null,
  setQuery: (query) => patch({ query }),
  runSearch: async (term) => {
    const reqId = ++latestReqId;
    patch({ status: "loading", error: null });
    try {
      const res = await fetch(\`/api/members?q=\${encodeURIComponent(term)}\`);
      if (!res.ok) throw new Error("Directory unavailable");
      const data: Member[] = await res.json();
      // Ignore stale responses if another search started later
      if (reqId !== latestReqId) return;
      patch({ status: "idle", results: data });
    } catch (err) {
      if (reqId !== latestReqId) return;
      patch({ status: "error", error: (err as Error).message, results: [] });
    }
  },
}));

export function AsyncSearch() {
  const query = useSearchHub((s) => s.query);
  const results = useSearchHub((s) => s.results);
  const status = useSearchHub((s) => s.status);
  const setQuery = useSearchHub((s) => s.setQuery);
  const runSearch = useSearchHub((s) => s.runSearch);

  useEffect(() => {
    const timer = window.setTimeout(() => void runSearch(query), 220);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {status === "loading" && <p>Searching...</p>}
      {results.map((m) => <p key={m.id}>{m.name} — {m.role}</p>)}
    </div>
  );
}`,

  scopedHub: `import { buildScopedHub } from "kalki-ui-store";

interface QuotaState {
  label: string;
  seats: number;
  maxSeats: number;
  addSeat: () => void;
  removeSeat: () => void;
}

// Each <Boundary> spawns an isolated instance (ideal for SSR & reusable widgets)
const QuotaHub = buildScopedHub<QuotaState>((patch) => ({
  label: "Team",
  seats: 3,
  maxSeats: 10,
  addSeat: () => patch((now) => ({ seats: Math.min(now.maxSeats, now.seats + 1) })),
  removeSeat: () => patch((now) => ({ seats: Math.max(1, now.seats - 1) })),
}));

function QuotaPanel() {
  const label = QuotaHub.useHub((s) => s.label);
  const seats = QuotaHub.useHub((s) => s.seats);
  const addSeat = QuotaHub.useHub((s) => s.addSeat);
  const removeSeat = QuotaHub.useHub((s) => s.removeSeat);

  return (
    <div>
      <span>{label}: {seats}</span>
      <button onClick={removeSeat}>-</button>
      <button onClick={addSeat}>+</button>
    </div>
  );
}

export function Workspaces() {
  return (
    <>
      <QuotaHub.Boundary seed={{ label: "Workspace A", seats: 2, maxSeats: 8 }}>
        <QuotaPanel />
      </QuotaHub.Boundary>
      <QuotaHub.Boundary seed={{ label: "Workspace B", seats: 6, maxSeats: 12 }}>
        <QuotaPanel />
      </QuotaHub.Boundary>
    </>
  );
}`,

  notifications: `import { useEffect } from "react";
import { buildHub, draftKit, memoLens, watchLensKit } from "kalki-ui-store";

interface Notice {
  id: number;
  title: string;
  read: boolean;
}

interface InboxHub {
  items: Notice[];
  filter: "all" | "unread";
  pushNotice: (title: string) => void;
  markRead: (id: number) => void;
  markAllRead: () => void;
  setFilter: (filter: "all" | "unread") => void;
}

const useInboxHub = buildHub<InboxHub>()(
  watchLensKit(
    draftKit((patch) => ({
      items: [],
      filter: "all",
      pushNotice: (title) =>
        patch((draft) => {
          draft.items.unshift({ id: Date.now(), title, read: false });
        }),
      markRead: (id) =>
        patch((draft) => {
          const item = draft.items.find((n) => n.id === id);
          if (item) item.read = true;
        }),
      markAllRead: () =>
        patch((draft) => {
          draft.items.forEach((n) => {
            n.read = true;
          });
        }),
      setFilter: (filter) => patch({ filter }),
    }))
  )
);

const unreadLens = memoLens(
  (s: InboxHub) => s.items,
  (items) => items.filter((n) => !n.read).length
);

export function NotificationCenter() {
  const unread = useInboxHub(unreadLens);
  const items = useInboxHub((s) => s.items);
  const markRead = useInboxHub((s) => s.markRead);

  // Fires ONLY when unread count changes — ignores filter switches!
  useEffect(() => {
    return useInboxHub.watch(unreadLens, (next, prev) => {
      document.title = next > 0 ? \`(\${next}) My App\` : "My App";
      console.log("Unread changed:", prev, "->", next);
    });
  }, []);

  return (
    <div>
      <span>Unread: {unread}</span>
      {items.map((n) => (
        <button key={n.id} onClick={() => markRead(n.id)}>{n.title}</button>
      ))}
    </div>
  );
}`,

  dataTable: `import { buildHub, memoLens } from "kalki-ui-store";

interface Product {
  id: number;
  name: string;
  category: "Hardware" | "Software";
  price: number;
}

interface InventoryHub {
  products: Product[];
  query: string;
  category: "All" | "Hardware" | "Software";
  sortAsc: boolean;
  setQuery: (query: string) => void;
  setCategory: (category: "All" | "Hardware" | "Software") => void;
  toggleSort: () => void;
}

const useInventoryHub = buildHub<InventoryHub>((patch) => ({
  products: [
    { id: 1, name: "4K Monitor", category: "Hardware", price: 499 },
    { id: 2, name: "Design Suite", category: "Software", price: 199 },
  ],
  query: "",
  category: "All",
  sortAsc: true,
  setQuery: (query) => patch({ query }),
  setCategory: (category) => patch({ category }),
  toggleSort: () => patch((now) => ({ sortAsc: !now.sortAsc })),
}));

// Multi-input memoLens recomputes ONLY when one of these 4 inputs changes
const filteredProductsLens = memoLens(
  [
    (s: InventoryHub) => s.products,
    (s) => s.query,
    (s) => s.category,
    (s) => s.sortAsc,
  ],
  (products, query, category, sortAsc) => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => (category === "All" ? true : p.category === category))
      .filter((p) => (q ? p.name.toLowerCase().includes(q) : true))
      .slice()
      .sort((a, b) => (sortAsc ? a.price - b.price : b.price - a.price));
  }
);

export function FilteredTable() {
  const rows = useInventoryHub(filteredProductsLens);
  const toggleSort = useInventoryHub((s) => s.toggleSort);

  return (
    <div>
      <button onClick={toggleSort}>Toggle sort</button>
      <p>Recomputations: {filteredProductsLens.runs()}</p>
      {rows.map((p) => <div key={p.id}>{p.name} — \${p.price}</div>)}
    </div>
  );
}`,

  checkout: `import { buildHub, draftKit, jsonAdapter, saveKit } from "kalki-ui-store";

interface CheckoutHub {
  step: 1 | 2 | 3;
  name: string;
  email: string;
  address: string;
  errors: Record<string, string>;
  submitted: boolean;
  setField: (field: "name" | "email" | "address", value: string) => void;
  nextStep: () => void;
  reset: () => void;
}

const useCheckoutHub = buildHub<CheckoutHub>()(
  saveKit(
    draftKit((patch, _read, hub) => ({
      step: 1,
      name: "",
      email: "",
      address: "",
      errors: {},
      submitted: false,
      setField: (field, value) =>
        patch((draft) => {
          draft[field] = value;
          delete draft.errors[field]; // Key deletion preserved automatically
        }),
      nextStep: () =>
        patch((draft) => {
          if (draft.step === 1) {
            if (!draft.name.trim()) draft.errors.name = "Name is required";
            if (!draft.email.includes("@")) draft.errors.email = "Invalid email";
            if (Object.keys(draft.errors).length === 0) draft.step = 2;
          } else if (draft.step === 2) {
            if (!draft.address.trim()) draft.errors.address = "Address required";
            else draft.step = 3;
          }
        }),
      reset: () => {
        patch(hub.baseline(), true);
        void hub.storage.wipe();
      },
    })),
    {
      key: "checkout-wizard",
      driver: jsonAdapter(() => localStorage),
      // Persist only form progress — keep validation errors transient
      pick: (s) => ({ step: s.step, name: s.name, email: s.email, address: s.address }),
    }
  )
);`,
};
