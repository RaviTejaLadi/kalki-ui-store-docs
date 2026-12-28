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
import { Alert, AlertBody, AlertFooter, AlertHeader } from "kalki-ui/alert";
import { Badge, BadgeIcon } from "kalki-ui/badge";
import { buttonVariants } from "kalki-ui/button";
import { Code } from "kalki-ui/code";
import { Heading } from "kalki-ui/heading";
import { Paragraph } from "kalki-ui/paragraph";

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
        patch({ posts: previousPosts });
      }
    },
  }))
);`;

const websocketCode = `import { buildCore } from "kalki-ui-store/core";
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
}`;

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

function UseCases() {
  const sections = [
    {
      icon: Lock,
      title: "Authentication Session",
      badge: "saveKit + inspectKit",
      variant: "primary" as const,
      desc: (
        <>
          Save only the signed-in <Code variant="primary">user</Code> with{" "}
          <Code variant="info">pick()</Code> so transient flags reset cleanly on
          reload.
        </>
      ),
      file: "useAuthHub.ts",
      code: authCode,
    },
    {
      icon: RefreshCw,
      title: "Optimistic Updates with Rollback",
      badge: "draftKit + read()",
      variant: "success" as const,
      desc: (
        <>
          Update the UI immediately, snapshot the previous slice via{" "}
          <Code variant="success">read()</Code>, and roll back cleanly on API
          failure.
        </>
      ),
      file: "useFeedHub.ts",
      code: optimisticCode,
    },
    {
      icon: Radio,
      title: "Real-Time WebSocket Stream Outside React",
      badge: "buildCore()",
      variant: "info" as const,
      desc: (
        <>
          Push live quotes into a pure TypeScript{" "}
          <Code variant="info">buildCore()</Code> instance so React only
          re-renders components watching that symbol.
        </>
      ),
      file: "livePriceCore.ts",
      code: websocketCode,
    },
    {
      icon: History,
      title: "Reusable Undo / Redo Factory",
      badge: "draftKit()",
      variant: "help" as const,
      desc: (
        <>
          Wrap <Code variant="help">buildHub()</Code> in a generic factory for
          bounded snapshot history anywhere in your app.
        </>
      ),
      file: "buildHistoryHub.ts",
      code: historyCode,
    },
    {
      icon: ShoppingCart,
      title: "Shopping Cart + Memoized Total",
      badge: "memoLens()",
      variant: "warning" as const,
      desc: (
        <>
          Compute derived totals in <Code variant="warning">memoLens()</Code> so
          values never drift out of sync with cart items.
        </>
      ),
      file: "useCartHub.ts",
      code: cartCode,
    },
    {
      icon: FileText,
      title: "Form State & Field Validation",
      badge: "draftKit()",
      variant: "primary" as const,
      desc: (
        <>
          Update nested fields and delete cleared error keys effortlessly with{" "}
          <Code variant="primary">draftKit()</Code>.
        </>
      ),
      file: "useFormHub.ts",
      code: formCode,
    },
  ];

  return (
    <div className="max-w-4xl space-y-10">
      <div className="space-y-3">
        <Badge variant="info" pill>
          <BadgeIcon aria-hidden="true">
            <FileCode className="h-3.5 w-3.5" />
          </BadgeIcon>
          Production Patterns
        </Badge>
        <Heading as="h1" className="text-4xl font-bold tracking-tight">
          <span className="brand-gradient-text">Real-World Use Cases</span>
        </Heading>
        <Paragraph size="lg" className="opacity-80">
          Battle-tested patterns for authentication, optimistic mutations,
          WebSocket streams, undo/redo history, carts, and forms.
        </Paragraph>
      </div>

      {sections.map(({ icon: Icon, title, badge, variant, desc, file, code }, i) => (
        <div key={title} className="space-y-4">
          {i > 0 && <hr className="k-divider my-8" />}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Heading as="h2" className="flex items-center gap-2 text-2xl font-semibold">
              <Icon className="h-5 w-5" />
              {title}
            </Heading>
            <Badge variant={variant} pill size="sm" className="font-mono">
              {badge}
            </Badge>
          </div>
          <Paragraph className="opacity-80">{desc}</Paragraph>
          <CodeBlock title={file} language="ts" code={code} />
        </div>
      ))}

      <Alert variant="primary">
        <AlertHeader className="flex items-center gap-2">
          <Play className="h-4 w-4" />
          <span>Try 16 live interactive demos</span>
        </AlertHeader>
        <AlertBody>
          Every example pairs a live kalki-ui widget with standalone
          copy-pasteable usage code.
        </AlertBody>
        <AlertFooter className="flex flex-wrap gap-2">
          <Link
            to="/comparison"
            className={buttonVariants({ variant: "outline", size: "sm", rounded: true })}
          >
            Compare Libraries
          </Link>
          <Link
            to="/examples"
            className={buttonVariants({ variant: "primary", size: "sm", rounded: true })}
          >
            <span>Open Live Examples</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </AlertFooter>
      </Alert>
    </div>
  );
}

export default UseCases;
