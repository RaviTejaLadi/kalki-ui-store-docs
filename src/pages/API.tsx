import { BookOpen } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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

const apiRows = [
  {
    name: "buildHub(setup)",
    entry: "kalki-ui-store",
    description:
      "Creates a zero-Provider React hook hub with .read(), .baseline(), .patch(), .watch(), and .teardown(). Supports currying buildHub<T>()(...).",
  },
  {
    name: "useHub(core, lens?, compare?)",
    entry: "kalki-ui-store",
    description:
      "Subscribes a React component to any core created with buildCore() or buildHub().",
  },
  {
    name: "usePick(lens)",
    entry: "kalki-ui-store",
    description:
      "Memoizes multi-field object or array lenses using flat structural equality.",
  },
  {
    name: "buildScopedHub(setup)",
    entry: "kalki-ui-store",
    description:
      "Returns { Boundary, useHub, useCore } for SSR isolation and per-subtree hub instances.",
  },
  {
    name: "buildCore(setup)",
    entry: "/core",
    description: "Framework-free reactive state core usable outside React.",
  },
  {
    name: "isFlatEqual(a, b)",
    entry: "/core",
    description:
      "Flat structural comparator supporting plain objects, arrays, Maps, Sets, Dates, RegExps, and NaN.",
  },
  {
    name: "memoLens(inputs, compute, options?)",
    entry: "/core",
    description:
      "Memoized derived computation with .runs(), .resetRuns(), .purge(), and .last().",
  },
  {
    name: "rewrite / isDrafted / unwrapDraft / rawValue / freezeOutput",
    entry: "/core",
    description:
      "Zero-dependency copy-on-write Proxy draft engine supporting objects, arrays, Maps, Sets, and frozen values.",
  },
  {
    name: "draftKit(setup)",
    entry: "/plugins",
    description:
      "Enables mutable-style updates inside patch((draft) => ...) while keeping snapshots immutable.",
  },
  {
    name: "saveKit(setup, options) + jsonAdapter()",
    entry: "/plugins",
    description:
      "Sync/async persistence with pick, version, upgrade, blend, deferRestore, onRestore, and hub.storage.",
  },
  {
    name: "inspectKit(setup, options?)",
    entry: "/plugins",
    description:
      "Browser DevTools inspection & time-travel bridge with tagged patches.",
  },
  {
    name: "watchLensKit(setup)",
    entry: "/plugins",
    description:
      "Extends hub.watch() to accept (lens, listener, { compare, immediate }).",
  },
  {
    name: "traceKit(setup, options?)",
    entry: "/plugins",
    description:
      "Grouped console trace logging showing before/after snapshots, tag, and timing.",
  },
];

const hubSignatures = `// Hook hub (zero Provider)
const useCounterHub = buildHub<State>((patch, read, hub) => ({ ... }));
const useEnhancedHub = buildHub<State>()(
  inspectKit(saveKit(draftKit((patch) => ({ ... })), { key: "my-key" }))
);

// Core methods (outside React)
hub.read();                                // Current snapshot
hub.baseline();                            // Initial snapshot
hub.patch(partialOrUpdater, replace?, tag?);
const stop = hub.watch((next, prev) => {});
hub.teardown();                            // Clear all watchers

// React hooks
const value = useCounterHub((s) => s.value);
const picked = useCounterHub(usePick((s) => ({ a: s.a, b: s.b })));
const fromCore = useHub(core, (s) => s.value, isFlatEqual);`;

const pluginSignatures = `// saveKit options
{
  key: "app-state",
  driver: jsonAdapter(() => localStorage), // Optional custom async driver
  pick: (state) => ({ theme: state.theme }),
  version: 1,
  upgrade: (savedData, fromVersion) => savedData,
  blend: (savedData, current) => ({ ...current, ...(savedData as object) }),
  deferRestore: false,
  onRestore: (current) => (restored, error) => {},
}

// hub.storage handle
hub.storage.isReady();
hub.storage.restore();
hub.storage.wipe();
hub.storage.onStart((state) => {});
hub.storage.onReady((state) => {});

// watchLensKit
hub.watch(
  (s) => s.count,
  (next, prev) => console.log(prev, "->", next),
  { compare: Object.is, immediate: true }
);`;

const coreSignatures = `// Draft engine
const next = rewrite(current, (draft) => {
  draft.items.push({ id: 1, text: "Hello" });
  delete draft.obsoleteKey;
});
isDrafted(value);
unwrapDraft(draft);
rawValue(draft);
freezeOutput(true);

// Memoized derived lens
const totalLens = memoLens(
  (s: CartHub) => s.items,
  (items) => items.reduce((sum, i) => sum + i.price * i.quantity, 0)
);
totalLens.runs();
totalLens.resetRuns();
totalLens.purge();
totalLens.last();`;

function API() {
  return (
    <div className="max-w-4xl space-y-10">
      <div className="space-y-3">
        <Badge variant="secondary" className="gap-1">
          <BookOpen className="h-3.5 w-3.5" />
          Reference
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight">API Reference</h1>
        <p className="text-lg text-muted-foreground">
          Every export across{" "}
          <code className="font-mono text-base text-foreground">
            kalki-ui-store
          </code>
          ,{" "}
          <code className="font-mono text-base text-foreground">/core</code>,
          and{" "}
          <code className="font-mono text-base text-foreground">/plugins</code>.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">All Exports</h2>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[38%]">Export</TableHead>
                  <TableHead className="w-[18%]">Entrypoint</TableHead>
                  <TableHead>Purpose</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apiRows.map((row) => (
                  <TableRow key={row.name}>
                    <TableCell className="font-mono text-xs font-medium break-words">
                      {row.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {row.entry}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {row.description}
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
        <h2 className="text-2xl font-semibold tracking-tight">
          Signature Cheat Sheet
        </h2>
        <Tabs defaultValue="hubs">
          <TabsList>
            <TabsTrigger value="hubs">Hubs &amp; Hooks</TabsTrigger>
            <TabsTrigger value="plugins">Plugin Kits</TabsTrigger>
            <TabsTrigger value="core">Drafts &amp; memoLens</TabsTrigger>
          </TabsList>
          <TabsContent value="hubs">
            <CodeBlock title="hubs.ts" language="ts" code={hubSignatures} />
          </TabsContent>
          <TabsContent value="plugins">
            <CodeBlock title="plugins.ts" language="ts" code={pluginSignatures} />
          </TabsContent>
          <TabsContent value="core">
            <CodeBlock title="core.ts" language="ts" code={coreSignatures} />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

export default API;
