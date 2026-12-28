import { Link } from "react-router-dom";
import {
  ArrowRight,
  Code,
  Github,
  Layers,
  Lock,
  Play,
  Sparkles,
  Zap,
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

const quickHubSnippet = `import { buildHub, usePick } from "kalki-ui-store";

interface CounterHub {
  count: number;
  bump: () => void;
  drop: () => void;
  reset: () => void;
}

// 1. Define a reactive hub (zero Provider needed!)
const useCounterHub = buildHub<CounterHub>((patch, _read, hub) => ({
  count: 0,
  bump: () => patch((now) => ({ count: now.count + 1 })),
  drop: () => patch((now) => ({ count: now.count - 1 })),
  reset: () => patch(hub.baseline(), true),
}));

// 2. Pick only what the component renders
export function Counter() {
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
}`;

const pluginHubSnippet = `import {
  buildHub,
  draftKit,
  saveKit,
  inspectKit,
  watchLensKit,
  jsonAdapter,
} from "kalki-ui-store";

interface SettingsHub {
  density: "comfortable" | "compact";
  sidebar: { open: boolean };
  toggleSidebar: () => void;
}

// Compose plugin kits with full TypeScript inference
export const useSettingsHub = buildHub<SettingsHub>()(
  inspectKit(
    saveKit(
      watchLensKit(
        draftKit((patch) => ({
          density: "comfortable",
          sidebar: { open: true },
          toggleSidebar: () =>
            patch(
              (draft) => {
                draft.sidebar.open = !draft.sidebar.open;
              },
              undefined,
              "settings/toggleSidebar"
            ),
        }))
      ),
      {
        key: "app-settings",
        version: 1,
        driver: jsonAdapter(() => localStorage),
        pick: (s) => ({ density: s.density, sidebar: s.sidebar }),
      }
    ),
    { label: "SettingsHub" }
  )
);`;

const features = [
  {
    icon: Zap,
    title: "Zero-Boilerplate Hubs",
    badge: "No Provider",
    description:
      "Call buildHub() and read state anywhere with lens functions. Powered by React useSyncExternalStore with a safe fallback for React 16.8–17.",
  },
  {
    icon: Lock,
    title: "Built-In Draft Engine",
    badge: "Zero deps",
    description:
      "Use rewrite() or draftKit() for direct mutable-style updates with automatic structural sharing — untouched branches keep identical references.",
  },
  {
    icon: Sparkles,
    title: "Composable Plugin Kits",
    badge: "Type-safe",
    description:
      "Stack draftKit, saveKit, inspectKit, watchLensKit, and traceKit in any order while preserving full TypeScript inference.",
  },
  {
    icon: Layers,
    title: "SSR & Framework-Free",
    badge: "Modular",
    description:
      "Share reactive cores outside React via kalki-ui-store/core or isolate per-subtree and SSR request state using buildScopedHub().",
  },
];

function Home() {
  return (
    <div className="max-w-4xl space-y-12">
      <section className="space-y-6 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            Zero runtime dependencies
          </Badge>
          <Badge variant="outline">React 16.8 – 19</Badge>
          <Badge variant="outline">ESM + CJS + TypeScript</Badge>
        </div>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Reactive state hubs for React — fast, minimal, and distinctly yours.
        </h1>

        <p className="max-w-2xl text-lg text-muted-foreground leading-relaxed">
          <code className="rounded bg-muted px-1.5 py-0.5 text-base font-medium text-foreground">
            kalki-ui-store
          </code>{" "}
          introduces a clean, original vocabulary —{" "}
          <strong>Hub, Core, Lens, Patch, Watch, Rewrite, and Plugin Kits</strong>{" "}
          — built around zero-boilerplate reactivity and predictable TypeScript
          ergonomics.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild className="gap-2">
            <Link to="/getting-started">
              <Code className="h-4 w-4" />
              Read the Guide
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="secondary" asChild className="gap-2">
            <Link to="/examples">
              <Play className="h-4 w-4" />
              Try Live Examples
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="gap-2">
            <a
              href="https://github.com/RaviTejaLadi/kalki-ui-store"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
          </Button>
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Clean by default, extensible with Plugin Kits
          </h2>
          <p className="text-sm text-muted-foreground">
            Start with a single hub in ten lines, then snap on persistence,
            draft editing, DevTools inspection, and lens watchers only when you
            need them.
          </p>
        </div>

        <Tabs defaultValue="hub">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="hub">Minimal Hub</TabsTrigger>
            <TabsTrigger value="kits">With Plugin Kits</TabsTrigger>
          </TabsList>
          <TabsContent value="hub">
            <CodeBlock
              title="useCounterHub.tsx"
              language="tsx"
              code={quickHubSnippet}
            />
          </TabsContent>
          <TabsContent value="kits">
            <CodeBlock
              title="useSettingsHub.ts"
              language="ts"
              code={pluginHubSnippet}
            />
          </TabsContent>
        </Tabs>
      </section>

      <Separator />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, badge, description }) => (
          <Card key={title}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Icon className="h-5 w-5 text-foreground" />
                <Badge variant="outline">{badge}</Badge>
              </div>
              <CardTitle className="pt-2 text-lg">{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Mental Model at a Glance
        </h2>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Term</TableHead>
                  <TableHead>API</TableHead>
                  <TableHead>What it does</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Hub</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono">
                      buildHub()
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    Hook-bound reactive container that works anywhere with no Provider.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Core</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono">
                      buildCore() + useHub()
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    Framework-free reactive container usable inside services and React alike.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Lens</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono">
                      usePick() / memoLens()
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    Projects only the data a component needs and skips unchanged renders.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Draft Rewrite</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono">
                      rewrite() / draftKit()
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    Updates nested objects, arrays, Maps, and Sets safely via copy-on-write.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Scoped Boundary</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono">
                      buildScopedHub()
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    Spawns a fresh hub instance per React subtree or SSR request.
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Alert>
          <Sparkles className="h-4 w-4" />
          <AlertTitle>This docs site runs on kalki-ui-store</AlertTitle>
          <AlertDescription>
            The Light / Dark / System theme menu in the header is driven by{" "}
            <code className="font-mono text-xs">buildHub()</code>, synced with{" "}
            <code className="font-mono text-xs">color-scheme</code>,{" "}
            <code className="font-mono text-xs">localStorage</code>, OS changes,
            and cross-tab storage events.
          </AlertDescription>
        </Alert>
      </section>
    </div>
  );
}

export default Home;
