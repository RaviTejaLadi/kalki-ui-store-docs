import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileCode,
  FileText,
  History,
  Lock,
  Play,
  Radio,
  RefreshCw,
  ShoppingCart,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const authCode = `import { buildHub, saveKit, inspectKit, jsonAdapter } from "kalki-ui-store";

interface AuthUser {
  id: string;
  name: string;
  role: "member" | "admin";
}

interface AuthHub {
  user: AuthUser | null;
  busy: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
}

export const useAuthHub = buildHub<AuthHub>()(
  inspectKit(
    saveKit(
      (patch) => ({
        user: null,
        busy: false,
        error: null,
        signIn: async (email, password) => {
          patch({ busy: true, error: null }, false, "auth/start");
          try {
            const res = await fetch("/api/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, password }),
            });
            if (!res.ok) throw new Error("Invalid email or password");
            const user: AuthUser = await res.json();
            patch({ user, busy: false }, false, "auth/success");
          } catch (err) {
            patch(
              { error: (err as Error).message, busy: false },
              false,
              "auth/error"
            );
          }
        },
        signOut: () => patch({ user: null, error: null }, false, "auth/signOut"),
      }),
      {
        key: "auth-session",
        driver: jsonAdapter(() => localStorage),
        pick: (s) => ({ user: s.user }),
      }
    ),
    { label: "AuthHub" }
  )
);`;

const cartCode = `import { buildHub, draftKit, memoLens } from "kalki-ui-store";

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface CartHub {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  increment: (id: number) => void;
  decrement: (id: number) => void;
  remove: (id: number) => void;
  clear: () => void;
}

export const useCartHub = buildHub<CartHub>()(
  draftKit((patch) => ({
    items: [],
    addItem: (item) =>
      patch((draft) => {
        const match = draft.items.find((i) => i.id === item.id);
        if (match) match.quantity += 1;
        else draft.items.push({ ...item, quantity: 1 });
      }),
    increment: (id) =>
      patch((draft) => {
        const match = draft.items.find((i) => i.id === id);
        if (match) match.quantity += 1;
      }),
    decrement: (id) =>
      patch((draft) => {
        const match = draft.items.find((i) => i.id === id);
        if (match && match.quantity > 1) match.quantity -= 1;
      }),
    remove: (id) =>
      patch((draft) => {
        draft.items = draft.items.filter((i) => i.id !== id);
      }),
    clear: () =>
      patch((draft) => {
        draft.items = [];
      }),
  }))
);

export const cartTotalLens = memoLens(
  (s: CartHub) => s.items,
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);`;

const formCode = `import { buildHub, draftKit } from "kalki-ui-store";

interface FormHub {
  values: Record<string, string>;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  setField: (field: string, value: string) => void;
  setError: (field: string, message: string) => void;
  reset: () => void;
}

export const useFormHub = buildHub<FormHub>()(
  draftKit((patch) => ({
    values: {},
    errors: {},
    touched: {},
    setField: (field, value) =>
      patch((draft) => {
        draft.values[field] = value;
        draft.touched[field] = true;
        delete draft.errors[field];
      }),
    setError: (field, message) =>
      patch((draft) => {
        draft.errors[field] = message;
      }),
    reset: () =>
      patch((draft) => {
        draft.values = {};
        draft.errors = {};
        draft.touched = {};
      }),
  }))
);`;

const optimisticCode = `import { buildHub, draftKit } from "kalki-ui-store";

interface Post {
  id: string;
  likes: number;
  likedByMe: boolean;
}

interface FeedHub {
  posts: Post[];
  toggleLike: (postId: string) => Promise<void>;
}

export const useFeedHub = buildHub<FeedHub>()(
  draftKit((patch, read) => ({
    posts: [],
    toggleLike: async (postId) => {
      // Save previous snapshot for instant rollback if the request fails
      const previousPosts = read().posts;

      patch((draft) => {
        const post = draft.posts.find((p) => p.id === postId);
        if (!post) return;
        post.likedByMe = !post.likedByMe;
        post.likes += post.likedByMe ? 1 : -1;
      });

      try {
        const res = await fetch(\`/api/posts/\${postId}/like\`, { method: "POST" });
        if (!res.ok) throw new Error("Failed to toggle like");
      } catch {
        // Restore previous state seamlessly
        patch({ posts: previousPosts });
      }
    },
  }))
);`;

const websocketCode = `// src/hubs/livePriceCore.ts — pure TypeScript, zero React imports!
import { buildCore } from "kalki-ui-store/core";
import { draftKit, watchLensKit } from "kalki-ui-store/plugins";

interface PriceCore {
  quotes: Record<string, number>;
  connected: boolean;
  setConnected: (connected: boolean) => void;
  recordQuote: (symbol: string, price: number) => void;
}

export const priceCore = buildCore<PriceCore>()(
  watchLensKit(
    draftKit((patch) => ({
      quotes: {},
      connected: false,
      setConnected: (connected) => patch({ connected }),
      recordQuote: (symbol, price) =>
        patch((draft) => {
          draft.quotes[symbol] = price;
        }),
    }))
  )
);

export function connectPriceFeed(url: string) {
  const socket = new WebSocket(url);
  socket.addEventListener("open", () => priceCore.read().setConnected(true));
  socket.addEventListener("close", () => priceCore.read().setConnected(false));
  socket.addEventListener("message", (event) => {
    const { symbol, price } = JSON.parse(event.data);
    priceCore.read().recordQuote(symbol, price);
  });
  return () => socket.close();
}

// Read a single symbol inside React:
// const btcPrice = useHub(priceCore, (s) => s.quotes.BTC);`;

const historyCode = `import { buildHub, draftKit } from "kalki-ui-store";

interface HistoryHub<T> {
  past: T[];
  present: T;
  future: T[];
  commit: (next: T) => void;
  undo: () => void;
  redo: () => void;
}

export function buildHistoryHub<T>(initial: T, limit = 50) {
  return buildHub<HistoryHub<T>>()(
    draftKit((patch) => ({
      past: [],
      present: initial,
      future: [],
      commit: (next) =>
        patch((draft) => {
          draft.past.push(draft.present as any);
          if (draft.past.length > limit) draft.past.shift();
          draft.present = next as any;
          draft.future = [];
        }),
      undo: () =>
        patch((draft) => {
          const prev = draft.past.pop();
          if (prev === undefined) return;
          draft.future.unshift(draft.present as any);
          draft.present = prev as any;
        }),
      redo: () =>
        patch((draft) => {
          const next = draft.future.shift();
          if (next === undefined) return;
          draft.past.push(draft.present as any);
          draft.present = next as any;
        }),
    }))
  );
}`;

function UseCases() {
  return (
    <div className="max-w-4xl space-y-10">
      <div className="space-y-3">
        <Badge variant="secondary" className="gap-1">
          <FileCode className="h-3.5 w-3.5" />
          Production Patterns
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight">
          Real-World Use Cases
        </h1>
        <p className="text-lg text-muted-foreground">
          Battle-tested patterns for authentication, carts, forms, optimistic
          updates, WebSocket streams, and reusable undo/redo history.
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Authentication Session
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Save only the signed-in{" "}
          <code className="font-mono text-foreground">user</code> with{" "}
          <code className="font-mono text-foreground">pick()</code> so transient{" "}
          <code className="font-mono text-foreground">busy</code> and{" "}
          <code className="font-mono text-foreground">error</code> flags reset
          cleanly on page reload.
        </p>
        <CodeBlock title="useAuthHub.ts" language="ts" code={authCode} />
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Optimistic Updates with Automatic Rollback
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Update the UI immediately, snapshot the previous slice via{" "}
          <code className="font-mono text-foreground">read()</code>, and restore
          it cleanly if the network call fails.
        </p>
        <CodeBlock title="useFeedHub.ts" language="ts" code={optimisticCode} />
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Radio className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Real-Time WebSocket Stream Outside React
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Push high-frequency quotes straight into a{" "}
          <code className="font-mono text-foreground">buildCore()</code> instance
          — components reading a single symbol via{" "}
          <code className="font-mono text-foreground">useHub()</code> re-render
          only when that symbol ticks.
        </p>
        <CodeBlock title="livePriceCore.ts" language="ts" code={websocketCode} />
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Reusable Undo / Redo Factory
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Wrap <code className="font-mono text-foreground">buildHub()</code> in
          your own typed factory for bounded snapshot history across editors,
          canvases, or settings screens.
        </p>
        <CodeBlock title="buildHistoryHub.ts" language="ts" code={historyCode} />
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Shopping Cart + Memoized Total
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Keep derived totals out of mutable state and compute them with{" "}
          <code className="font-mono text-foreground">memoLens()</code> so they
          never drift out of sync.
        </p>
        <CodeBlock title="useCartHub.ts" language="ts" code={cartCode} />
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Form State &amp; Field Validation
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Update nested fields and delete cleared error keys effortlessly with{" "}
          <code className="font-mono text-foreground">draftKit()</code>.
        </p>
        <CodeBlock title="useFormHub.ts" language="ts" code={formCode} />
      </section>

      <Alert>
        <Play className="h-4 w-4" />
        <AlertTitle>Try 16 live interactive demos</AlertTitle>
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          <span>
            Every example pairs a working shadcn/ui widget with standalone
            copy-pasteable usage code.
          </span>
          <div className="flex gap-2">
            <Button asChild size="sm" variant="outline">
              <Link to="/comparison">Compare Libraries</Link>
            </Button>
            <Button asChild size="sm" className="gap-1.5">
              <Link to="/examples">
                Open Live Examples
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  );
}

export default UseCases;
