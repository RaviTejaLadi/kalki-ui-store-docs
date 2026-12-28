import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Layers,
  Minus,
  Package,
  Scale,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Alert, AlertBody, AlertFooter, AlertHeader } from "kalki-ui/alert";
import { Badge, BadgeIcon } from "kalki-ui/badge";
import { buttonVariants } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";
import { Heading } from "kalki-ui/heading";
import { Paragraph } from "kalki-ui/paragraph";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "kalki-ui/table";
import { Tab, Tabs } from "kalki-ui/tabs";

type CellStatus = "yes" | "partial" | "no";

function StatusPill({ status, label }: { status: CellStatus; label: string }) {
  if (status === "yes") {
    return (
      <Badge variant="success" pill size="sm">
        <BadgeIcon aria-hidden="true">
          <Check className="h-3 w-3" />
        </BadgeIcon>
        {label}
      </Badge>
    );
  }
  if (status === "partial") {
    return (
      <Badge variant="warning" pill size="sm">
        <BadgeIcon aria-hidden="true">
          <AlertCircle className="h-3 w-3" />
        </BadgeIcon>
        {label}
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" pill size="sm">
      <BadgeIcon aria-hidden="true">
        <Minus className="h-3 w-3" />
      </BadgeIcon>
      {label}
    </Badge>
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
    zustand: { status: "partial", label: "1 shim (<18)" },
    rtk: { status: "no", label: "Multiple" },
    jotai: { status: "yes", label: "0" },
    context: { status: "yes", label: "0 (built-in)" },
  },
  {
    feature: "Provider required?",
    kalki: { status: "yes", label: "No" },
    zustand: { status: "yes", label: "No" },
    rtk: { status: "no", label: "Yes" },
    jotai: { status: "yes", label: "Optional" },
    context: { status: "no", label: "Yes" },
  },
  {
    feature: "Built-in draft mutations",
    kalki: { status: "yes", label: "Built-in" },
    zustand: { status: "partial", label: "Add immer" },
    rtk: { status: "yes", label: "Bundled" },
    jotai: { status: "partial", label: "Add plugin" },
    context: { status: "no", label: "Manual" },
  },
  {
    feature: "Built-in memoized lens",
    kalki: { status: "yes", label: "memoLens()" },
    zustand: { status: "no", label: "External" },
    rtk: { status: "yes", label: "reselect" },
    jotai: { status: "yes", label: "Atoms" },
    context: { status: "partial", label: "useMemo" },
  },
  {
    feature: "Flat multi-field pick hook",
    kalki: { status: "yes", label: "usePick()" },
    zustand: { status: "yes", label: "Built-in" },
    rtk: { status: "partial", label: "Custom eq" },
    jotai: { status: "no", label: "Split atoms" },
    context: { status: "no", label: "No" },
  },
  {
    feature: "Sync & async persistence + upgrades",
    kalki: { status: "yes", label: "saveKit()" },
    zustand: { status: "yes", label: "Built-in" },
    rtk: { status: "partial", label: "External" },
    jotai: { status: "partial", label: "Storage atom" },
    context: { status: "no", label: "DIY" },
  },
  {
    feature: "DevTools time-travel",
    kalki: { status: "yes", label: "inspectKit()" },
    zustand: { status: "yes", label: "Built-in" },
    rtk: { status: "yes", label: "Built-in" },
    jotai: { status: "partial", label: "External" },
    context: { status: "no", label: "No" },
  },
  {
    feature: "Targeted outside-React watcher",
    kalki: { status: "yes", label: "watchLensKit()" },
    zustand: { status: "yes", label: "Built-in" },
    rtk: { status: "partial", label: "Listener" },
    jotai: { status: "partial", label: "Per atom" },
    context: { status: "no", label: "No" },
  },
  {
    feature: "Console diff & timing trace",
    kalki: { status: "yes", label: "traceKit()" },
    zustand: { status: "no", label: "DIY" },
    rtk: { status: "no", label: "External" },
    jotai: { status: "no", label: "External" },
    context: { status: "no", label: "DIY" },
  },
  {
    feature: "SSR / per-subtree isolation",
    kalki: { status: "yes", label: "buildScopedHub()" },
    zustand: { status: "partial", label: "Manual Ctx" },
    rtk: { status: "yes", label: "Per-req" },
    jotai: { status: "yes", label: "Provider" },
    context: { status: "yes", label: "Built-in" },
  },
  {
    feature: "React 16.8 – 19 tearing-safe sync",
    kalki: { status: "yes", label: "Auto + fallback" },
    zustand: { status: "yes", label: "18+ (v5)" },
    rtk: { status: "yes", label: "react-redux" },
    jotai: { status: "yes", label: "18+" },
    context: { status: "partial", label: "Coarse" },
  },
  {
    feature: "Usable outside React",
    kalki: { status: "yes", label: "buildCore()" },
    zustand: { status: "yes", label: "Vanilla" },
    rtk: { status: "yes", label: "Store" },
    jotai: { status: "yes", label: "Vanilla" },
    context: { status: "no", label: "No" },
  },
];

const kalkiCompareCode = `import {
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

export const unreadCountLens = memoLens(
  (s: InboxHub) => s.messages,
  (messages) => messages.filter((m) => !m.read).length
);`;

const zustandCompareCode = `// Minimal hook stores typically require installing \`immer\` separately
// and writing manual/external memoization for derived values.
// - Extra dependency for draft mutations
// - Hand-rolled React Context + ref wrapper for SSR isolation
// - No built-in memoized lens helper or console diff/timing tracer`;

const rtkCompareCode = `// Heavy action/reducer suites are powerful for large teams,
// but require more files, ceremony, and bundled dependencies:
// 1. Slice definitions with named action objects
// 2. Store setup + root Provider wrapper
// 3. Separate typed hook exports
// 4. External persistence & logger packages`;

const contextCompareCode = `// React Context + useReducer
// - Requires a <Provider> wrapper per domain
// - Re-renders every consumer when any field updates
// - No built-in persistence, migrations, drafts, or DevTools
// - Not usable outside React components`;

const advantages: Array<{
  icon: typeof Package;
  title: string;
  accent: string;
  variant: "primary" | "help" | "info" | "success";
  description: string;
}> = [
  {
    icon: Package,
    title: "Truly Zero Runtime Dependencies",
    accent: "accent-card-blue",
    variant: "primary",
    description:
      "Ships its own copy-on-write draft engine (rewrite / draftKit), memoized lens cache (memoLens), flat equality check (isFlatEqual), and React 16.8–19 sync layer — no immer, no reselect, no shims to audit.",
  },
  {
    icon: Layers,
    title: "One Cohesive, Original Vocabulary",
    accent: "accent-card-violet",
    variant: "help",
    description:
      "Every hub and core shares five crystal-clear verbs: read(), baseline(), patch(), watch(), and teardown(). No juggling action objects, reducers, slices, and thunks.",
  },
  {
    icon: Sparkles,
    title: "Batteries Included via Tree-Shakable Kits",
    accent: "accent-card-cyan",
    variant: "info",
    description:
      "draftKit, saveKit (sync/async + schema version upgrades), inspectKit (DevTools time-travel), watchLensKit, and traceKit ship under kalki-ui-store/plugins and tree-shake cleanly.",
  },
  {
    icon: Zap,
    title: "Built-in SSR Boundary & React 16.8–19 Support",
    accent: "accent-card-emerald",
    variant: "success",
    description:
      "buildScopedHub() eliminates hand-rolled Context + useRef boilerplate for Next.js / SSR and reusable widgets, while native useSyncExternalStore falls back cleanly on React 16.8 and 17.",
  },
];

function Comparison() {
  return (
    <div className="max-w-5xl space-y-12">
      <div className="space-y-3">
        <Badge variant="help" pill>
          <BadgeIcon aria-hidden="true">
            <Scale className="h-3.5 w-3.5" />
          </BadgeIcon>
          Honest Comparison
        </Badge>
        <Heading as="h1" className="text-4xl font-bold tracking-tight">
          <span className="brand-gradient-text">Why kalki-ui-store?</span>
        </Heading>
        <Paragraph size="lg" className="max-w-3xl opacity-80">
          An honest breakdown comparing <Code variant="primary">kalki-ui-store</Code>{" "}
          against Zustand, Redux Toolkit, Jotai, and React Context — including
          what extra value this package adds and when another tool fits better.
        </Paragraph>
      </div>

      <section className="space-y-4">
        <Heading as="h2" className="text-2xl font-semibold">
          Key Advantages of kalki-ui-store
        </Heading>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {advantages.map(({ icon: Icon, title, accent, variant, description }) => (
            <Card key={title} className={accent}>
              <CardHeader>
                <Badge variant={variant} size="md" className="w-fit">
                  <BadgeIcon aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </BadgeIcon>
                  Advantage
                </Badge>
                <CardTitle className="pt-2 text-lg">{title}</CardTitle>
                <CardDescription className="leading-relaxed">
                  {description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <hr className="k-divider" />

      <section className="space-y-4">
        <Heading as="h2" className="text-2xl font-semibold">
          Feature Matrix
        </Heading>
        <Paragraph className="opacity-75">
          Built-in capabilities out of the box without installing extra helper
          packages.
        </Paragraph>
        <Card className="overflow-hidden accent-card-blue">
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Capability</TableCell>
                  <TableCell isHeader>kalki-ui-store</TableCell>
                  <TableCell isHeader>Zustand</TableCell>
                  <TableCell isHeader>Redux Toolkit</TableCell>
                  <TableCell isHeader>Jotai</TableCell>
                  <TableCell isHeader>React Context</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {matrixRows.map((row) => (
                  <TableRow key={row.feature}>
                    <TableCell className="font-medium text-sm">
                      {row.feature}
                    </TableCell>
                    <TableCell>
                      <StatusPill {...row.kalki} />
                    </TableCell>
                    <TableCell>
                      <StatusPill {...row.zustand} />
                    </TableCell>
                    <TableCell>
                      <StatusPill {...row.rtk} />
                    </TableCell>
                    <TableCell>
                      <StatusPill {...row.jotai} />
                    </TableCell>
                    <TableCell>
                      <StatusPill {...row.context} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <hr className="k-divider" />

      <section className="space-y-4">
        <Heading as="h2" className="text-2xl font-semibold">
          Same Real Feature, Different Effort
        </Heading>
        <Tabs size="sm" aria-label="Library comparison">
          <Tab label="kalki-ui-store" value="kalki">
            <div className="pt-2">
              <CodeBlock title="useInboxHub.ts" language="ts" code={kalkiCompareCode} />
            </div>
          </Tab>
          <Tab label="Minimal Hook Stores" value="zustand">
            <div className="pt-2">
              <CodeBlock title="notes.ts" language="ts" code={zustandCompareCode} />
            </div>
          </Tab>
          <Tab label="Action/Reducer Suites" value="rtk">
            <div className="pt-2">
              <CodeBlock title="notes.ts" language="ts" code={rtkCompareCode} />
            </div>
          </Tab>
          <Tab label="React Context" value="context">
            <div className="pt-2">
              <CodeBlock title="notes.ts" language="ts" code={contextCompareCode} />
            </div>
          </Tab>
        </Tabs>
      </section>

      <section className="space-y-4">
        <Heading as="h2" className="flex items-center gap-2 text-2xl font-semibold">
          <ShieldCheck className="h-5 w-5" />
          Honest Trade-Offs: When to Pick Something Else
        </Heading>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="accent-card-amber">
            <CardHeader>
              <CardTitle className="text-base">Choose Redux Toolkit if...</CardTitle>
              <CardDescription>
                Your team already relies on a large Redux ecosystem or RTK Query
                for normalized REST caching.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="accent-card-cyan">
            <CardHeader>
              <CardTitle className="text-base">Choose Jotai if...</CardTitle>
              <CardDescription>
                Your app behaves like a spreadsheet, canvas, or graph with
                thousands of bottom-up interdependent atoms.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="accent-card-emerald">
            <CardHeader>
              <CardTitle className="text-base">Pair with TanStack Query if...</CardTitle>
              <CardDescription>
                You need heavy server-cache orchestration (polling, infinite
                scroll, invalidation). Keep client UI state in{" "}
                <Code variant="primary">kalki-ui-store</Code>.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Alert variant="success">
          <AlertHeader className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span>Bottom line</span>
          </AlertHeader>
          <AlertBody>
            Want zero dependencies, clean original terminology, built-in drafts,
            memoized lenses, persistence, DevTools, tracing, and SSR boundaries
            in one package? You&apos;re in the right place.
          </AlertBody>
          <AlertFooter>
            <Link
              to="/examples"
              className={buttonVariants({ variant: "primary", size: "sm", rounded: true })}
            >
              <span>Explore 16 Live Examples</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </AlertFooter>
        </Alert>
      </section>
    </div>
  );
}

export default Comparison;
