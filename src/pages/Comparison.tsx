import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Layers,
  Minus,
  Package,
  Scale,
  ShieldCheck,
  Sparkles,
  Zap,
  AlertCircle,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type CellStatus = "yes" | "partial" | "no";

function StatusBadge({ status, label }: { status: CellStatus; label: string }) {
  if (status === "yes") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === "partial") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <Minus className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

const matrixRows: Array<{
  feature: string;
  kalki: { status: CellStatus; label: string };
  zustand: { status: CellStatus; label: string };
  rtk: { status: CellStatus; label: string };
  jotai: { status: CellStatus; label: string };
  context: { status: CellStatus; label: string };
}> = [
  {
    feature: "Runtime dependencies",
    kalki: { status: "yes", label: "0" },
    zustand: { status: "partial", label: "Minimal (1 shim pkg on <18)" },
    rtk: { status: "no", label: "Several (immer, redux, reselect, thunk)" },
    jotai: { status: "yes", label: "0" },
    context: { status: "yes", label: "0 (built-in)" },
  },
  {
    feature: "Provider required?",
    kalki: { status: "yes", label: "No (optional Boundary)" },
    zustand: { status: "yes", label: "No" },
    rtk: { status: "no", label: "Yes (<Provider>)" },
    jotai: { status: "yes", label: "No (optional Provider)" },
    context: { status: "no", label: "Yes (<Context.Provider>)" },
  },
  {
    feature: "Built-in draft mutations",
    kalki: { status: "yes", label: "Built-in (rewrite / draftKit)" },
    zustand: { status: "partial", label: "Requires immer pkg" },
    rtk: { status: "yes", label: "Bundled (immer pkg)" },
    jotai: { status: "partial", label: "Requires jotai-immer" },
    context: { status: "no", label: "Manual spreading" },
  },
  {
    feature: "Built-in memoized derived lens",
    kalki: { status: "yes", label: "Built-in (memoLens)" },
    zustand: { status: "no", label: "Manual / external" },
    rtk: { status: "yes", label: "Bundled (reselect)" },
    jotai: { status: "yes", label: "Derived atoms" },
    context: { status: "partial", label: "Manual useMemo" },
  },
  {
    feature: "Flat multi-field pick hook",
    kalki: { status: "yes", label: "Built-in (usePick)" },
    zustand: { status: "yes", label: "Built-in" },
    rtk: { status: "partial", label: "Custom equalityFn" },
    jotai: { status: "no", label: "Split into atoms" },
    context: { status: "no", label: "Whole context re-renders" },
  },
  {
    feature: "Sync & async persistence + migrations",
    kalki: { status: "yes", label: "Built-in (saveKit)" },
    zustand: { status: "yes", label: "Built-in middleware" },
    rtk: { status: "partial", label: "External (redux-persist)" },
    jotai: { status: "partial", label: "atomWithStorage" },
    context: { status: "no", label: "DIY useEffect" },
  },
  {
    feature: "DevTools time-travel",
    kalki: { status: "yes", label: "Built-in (inspectKit)" },
    zustand: { status: "yes", label: "Built-in middleware" },
    rtk: { status: "yes", label: "Built-in" },
    jotai: { status: "partial", label: "Requires jotai-devtools" },
    context: { status: "no", label: "Not available" },
  },
  {
    feature: "Targeted outside-React watcher",
    kalki: { status: "yes", label: "Built-in (watchLensKit)" },
    zustand: { status: "yes", label: "Built-in middleware" },
    rtk: { status: "partial", label: "Listener middleware / DIY" },
    jotai: { status: "partial", label: "store.sub (per atom)" },
    context: { status: "no", label: "React tree only" },
  },
  {
    feature: "Console diff & timing trace",
    kalki: { status: "yes", label: "Built-in (traceKit)" },
    zustand: { status: "no", label: "DIY middleware" },
    rtk: { status: "no", label: "External (redux-logger)" },
    jotai: { status: "no", label: "External devtools" },
    context: { status: "no", label: "DIY console.log" },
  },
  {
    feature: "SSR / per-subtree isolation",
    kalki: { status: "yes", label: "Built-in (buildScopedHub)" },
    zustand: { status: "partial", label: "Manual React Context wrapper" },
    rtk: { status: "yes", label: "Per-request <Provider>" },
    jotai: { status: "yes", label: "Per-subtree <Provider>" },
    context: { status: "yes", label: "Built-in" },
  },
  {
    feature: "React 16.8 – 19 tearing-safe sync",
    kalki: { status: "yes", label: "Auto native + fallback" },
    zustand: { status: "yes", label: "Native (v5: React 18+)" },
    rtk: { status: "yes", label: "Via react-redux" },
    jotai: { status: "yes", label: "Native React 18+" },
    context: { status: "partial", label: "Coarse updates" },
  },
  {
    feature: "Usable outside React",
    kalki: { status: "yes", label: "buildCore() (/core)" },
    zustand: { status: "yes", label: "Vanilla subpath" },
    rtk: { status: "yes", label: "Store object" },
    jotai: { status: "yes", label: "Vanilla store" },
    context: { status: "no", label: "No" },
  },
];

const kalkiCompareCode = `// kalki-ui-store — 0 extra packages needed!
import {
  buildHub,
  draftKit,
  saveKit,
  inspectKit,
  jsonAdapter,
  memoLens,
} from "kalki-ui-store";

interface InboxHub {
  messages: Array<{ id: number; text: string; read: boolean }>;
  markRead: (id: number) => void;
  add: (text: string) => void;
}

export const useInboxHub = buildHub<InboxHub>()(
  inspectKit(
    saveKit(
      draftKit((patch) => ({
        messages: [],
        markRead: (id) =>
          patch(
            (draft) => {
              const msg = draft.messages.find((m) => m.id === id);
              if (msg) msg.read = true;
            },
            undefined,
            "inbox/markRead"
          ),
        add: (text) =>
          patch(
            (draft) => {
              draft.messages.push({ id: Date.now(), text, read: false });
            },
            undefined,
            "inbox/add"
          ),
      })),
      {
        key: "inbox-v1",
        driver: jsonAdapter(() => localStorage),
        pick: (s) => ({ messages: s.messages }),
      }
    ),
    { label: "InboxHub" }
  )
);

// Built-in memoized derived value — no extra library
export const unreadCountLens = memoLens(
  (s: InboxHub) => s.messages,
  (messages) => messages.filter((m) => !m.read).length
);`;

const zustandCompareCode = `// Other minimal hook stores — requires installing \`immer\` separately
// and writing manual/external memoization for derived values.
// (Conceptual comparison only — not part of kalki-ui-store)
//
// Packages needed:
//   npm install <hook-store> immer
//
// - Draft updates require installing an external \`immer\` dependency.
// - Scoped SSR isolation requires writing your own React Context + ref boilerplate.
// - Derived memoization (like unreadCount) has no built-in helper.
// - Console diff & timing trace plugin has to be hand-written.`;

const rtkCompareCode = `// Heavy action/reducer frameworks — powerful, but more boilerplate
// and multiple bundled runtime dependencies.
// (Conceptual comparison only — not part of kalki-ui-store)
//
// Typical setup requires:
//   1. Separate slice definitions with named action objects
//   2. Central store configuration + root Provider wrapper
//   3. Separate typed hook files
//   4. External persistence package + manual storage adapter config
//   5. External logger package for console action traces
//
// Great for massive teams already invested in that ecosystem,
// overkill when you just want fast, typed, self-contained state.`;

const contextCompareCode = `// Built-in React Context + useReducer
// - Requires wrapping trees in <Provider> for every shared domain.
// - Any single field change re-renders EVERY consumer of that context.
// - No built-in persistence, migrations, drafts, or DevTools time-travel.
// - Cannot be read or updated cleanly outside React components (e.g. WebSockets).
// - Good for rarely changing globals (locale, router), poor for frequent state updates.`;

const advantages = [
  {
    icon: Package,
    title: "Truly Zero Runtime Dependencies",
    description:
      "Ships its own copy-on-write draft engine (rewrite / draftKit), memoized lens cache (memoLens), flat equality check (isFlatEqual), and React 16.8–19 sync layer — no immer, no reselect, no shims to track or audit.",
  },
  {
    icon: Layers,
    title: "One Cohesive, Original Vocabulary",
    description:
      "Every hub and core shares five crystal-clear verbs: read(), baseline(), patch(), watch(), and teardown(). No switching mental models between action objects, reducers, slices, and thunks.",
  },
  {
    icon: Sparkles,
    title: "Batteries Included via Tree-Shakable Kits",
    description:
      "draftKit, saveKit (sync/async + schema version upgrades), inspectKit (DevTools time-travel), watchLensKit, and traceKit all ship in kalki-ui-store/plugins and tree-shake away when unused.",
  },
  {
    icon: Zap,
    title: "Built-in SSR Boundary & React 16.8–19 Support",
    description:
      "buildScopedHub() eliminates hand-rolled Context + useRef boilerplate for Next.js / SSR and reusable widgets. And native useSyncExternalStore falls back automatically on React 16.8 and 17.",
  },
];

function Comparison() {
  return (
    <div className="max-w-5xl space-y-12">
      <div className="space-y-3">
        <Badge variant="secondary" className="gap-1">
          <Scale className="h-3.5 w-3.5" />
          Honest Comparison
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight">
          Why kalki-ui-store?
        </h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          An honest side-by-side breakdown comparing{" "}
          <code className="font-mono text-base text-foreground">
            kalki-ui-store
          </code>{" "}
          against Zustand, Redux Toolkit, Jotai, and React Context — including
          what extra value this package adds and when another tool is a better
          fit.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Key Advantages of kalki-ui-store
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {advantages.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader>
                <Icon className="h-5 w-5 text-foreground mb-1" />
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription className="leading-relaxed">
                  {description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Feature Matrix
          </h2>
          <p className="text-sm text-muted-foreground">
            Built-in capabilities out of the box without installing extra helper
            packages.
          </p>
        </div>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Capability</TableHead>
                  <TableHead className="bg-muted/50 font-semibold text-foreground min-w-[175px]">
                    kalki-ui-store
                  </TableHead>
                  <TableHead className="min-w-[155px]">Zustand</TableHead>
                  <TableHead className="min-w-[165px]">Redux Toolkit</TableHead>
                  <TableHead className="min-w-[145px]">Jotai</TableHead>
                  <TableHead className="min-w-[145px]">React Context</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matrixRows.map((row) => (
                  <TableRow key={row.feature}>
                    <TableCell className="font-medium text-sm">
                      {row.feature}
                    </TableCell>
                    <TableCell className="bg-muted/30">
                      <StatusBadge {...row.kalki} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge {...row.zustand} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge {...row.rtk} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge {...row.jotai} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge {...row.context} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Same Real Feature, Different Effort
          </h2>
          <p className="text-sm text-muted-foreground">
            Scenario: an inbox domain with draft mutations, localStorage
            persistence, DevTools inspection, and a memoized unread count.
          </p>
        </div>

        <Tabs defaultValue="kalki">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="kalki">kalki-ui-store</TabsTrigger>
            <TabsTrigger value="zustand">Minimal Hook Stores</TabsTrigger>
            <TabsTrigger value="rtk">Action/Reducer Suites</TabsTrigger>
            <TabsTrigger value="context">React Context</TabsTrigger>
          </TabsList>
          <TabsContent value="kalki">
            <CodeBlock
              title="useInboxHub.ts"
              language="ts"
              code={kalkiCompareCode}
            />
          </TabsContent>
          <TabsContent value="zustand">
            <CodeBlock
              title="comparison-notes.ts"
              language="ts"
              code={zustandCompareCode}
            />
          </TabsContent>
          <TabsContent value="rtk">
            <CodeBlock
              title="comparison-notes.ts"
              language="ts"
              code={rtkCompareCode}
            />
          </TabsContent>
          <TabsContent value="context">
            <CodeBlock
              title="comparison-notes.ts"
              language="ts"
              code={contextCompareCode}
            />
          </TabsContent>
        </Tabs>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Quick Concept Mapping
        </h2>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Concept</TableHead>
                  <TableHead>kalki-ui-store</TableHead>
                  <TableHead>Common Alternative Term</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Hook-bound container</TableCell>
                  <TableCell className="font-mono text-xs">buildHub()</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    Store hook factory / Context provider
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Framework-free container</TableCell>
                  <TableCell className="font-mono text-xs">buildCore()</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    Vanilla store / standalone container
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Update / Reset / Read</TableCell>
                  <TableCell className="font-mono text-xs">
                    patch() / baseline() / read()
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    Update / initial snapshot / read current
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Multi-field equality pick</TableCell>
                  <TableCell className="font-mono text-xs">
                    usePick() + isFlatEqual()
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    Shallow selector helper
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Derived cache</TableCell>
                  <TableCell className="font-mono text-xs">memoLens()</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    Memoized selector library
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Draft immutability</TableCell>
                  <TableCell className="font-mono text-xs">
                    rewrite() / draftKit()
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    External Immer producer
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Persistence + migration</TableCell>
                  <TableCell className="font-mono text-xs">
                    saveKit() + jsonAdapter()
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    Persist plugin / external storage lib
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">SSR / subtree instance</TableCell>
                  <TableCell className="font-mono text-xs">
                    buildScopedHub() → Boundary
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    Hand-rolled Context + useRef wrapper
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Honest Trade-Offs: When to Pick Something Else
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="text-base">Choose Redux Toolkit if...</CardTitle>
              <CardDescription>
                Your team already relies on a large Redux ecosystem, strict
                event-sourcing action logs, or RTK Query for normalized REST
                caching.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="text-base">Choose Jotai if...</CardTitle>
              <CardDescription>
                Your app behaves like a spreadsheet, canvas, or node graph with
                thousands of fine-grained bottom-up interdependent atoms.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="text-base">Pair with TanStack Query if...</CardTitle>
              <CardDescription>
                You need heavy server-state orchestration (retries, infinite
                scroll, background refetching, cache invalidation). Keep client
                UI state in <code className="font-mono text-xs">kalki-ui-store</code>.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Alert>
          <Sparkles className="h-4 w-4" />
          <AlertTitle>Bottom line</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>
              Want zero dependencies, clean original terminology, built-in
              drafts, memoized lenses, persistence, DevTools, tracing, and SSR
              boundaries in one package? You&apos;re in the right place.
            </span>
            <Button asChild size="sm" className="gap-1.5">
              <Link to="/examples">
                Explore 16 Live Examples
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </AlertDescription>
        </Alert>
      </section>
    </div>
  );
}

export default Comparison;
