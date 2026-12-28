import { BookOpen } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Badge, BadgeIcon } from "kalki-ui/badge";
import { Card, CardContent } from "kalki-ui/card";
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

const apiRows: Array<{
  name: string;
  entry: string;
  variant: "primary" | "info" | "help";
  description: string;
}> = [
  {
    name: "buildHub(setup)",
    entry: "kalki-ui-store",
    variant: "primary",
    description:
      "Creates a zero-Provider React hook hub with .read(), .baseline(), .patch(), .watch(), and .teardown(). Supports currying buildHub<T>()(...).",
  },
  {
    name: "useHub(core, lens?, compare?)",
    entry: "kalki-ui-store",
    variant: "primary",
    description:
      "Subscribes a React component to any core created with buildCore() or buildHub().",
  },
  {
    name: "usePick(lens)",
    entry: "kalki-ui-store",
    variant: "primary",
    description:
      "Memoizes multi-field object or array lenses using flat structural equality.",
  },
  {
    name: "buildScopedHub(setup)",
    entry: "kalki-ui-store",
    variant: "primary",
    description:
      "Returns { Boundary, useHub, useCore } for SSR isolation and per-subtree hub instances.",
  },
  {
    name: "buildCore(setup)",
    entry: "/core",
    variant: "info",
    description: "Framework-free reactive state core usable outside React.",
  },
  {
    name: "isFlatEqual(a, b)",
    entry: "/core",
    variant: "info",
    description:
      "Flat structural comparator supporting plain objects, arrays, Maps, Sets, Dates, RegExps, and NaN.",
  },
  {
    name: "memoLens(inputs, compute, options?)",
    entry: "/core",
    variant: "info",
    description:
      "Memoized derived computation with .runs(), .resetRuns(), .purge(), and .last().",
  },
  {
    name: "rewrite / isDrafted / unwrapDraft / rawValue / freezeOutput",
    entry: "/core",
    variant: "info",
    description:
      "Zero-dependency copy-on-write Proxy draft engine supporting objects, arrays, Maps, Sets, and frozen values.",
  },
  {
    name: "draftKit(setup)",
    entry: "/plugins",
    variant: "help",
    description:
      "Enables mutable-style updates inside patch((draft) => ...) while keeping snapshots immutable.",
  },
  {
    name: "saveKit(setup, options) + jsonAdapter()",
    entry: "/plugins",
    variant: "help",
    description:
      "Sync/async persistence with pick, version, upgrade, blend, deferRestore, onRestore, and hub.storage.",
  },
  {
    name: "inspectKit(setup, options?)",
    entry: "/plugins",
    variant: "help",
    description:
      "Browser DevTools inspection & time-travel bridge with tagged patches.",
  },
  {
    name: "watchLensKit(setup)",
    entry: "/plugins",
    variant: "help",
    description:
      "Extends hub.watch() to accept (lens, listener, { compare, immediate }).",
  },
  {
    name: "traceKit(setup, options?)",
    entry: "/plugins",
    variant: "help",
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
hub.read();
hub.baseline();
hub.patch(partialOrUpdater, replace?, tag?);
const stop = hub.watch((next, prev) => {});
hub.teardown();

// React hooks
const value = useCounterHub((s) => s.value);
const picked = useCounterHub(usePick((s) => ({ a: s.a, b: s.b })));
const fromCore = useHub(core, (s) => s.value, isFlatEqual);`;

const pluginSignatures = `// saveKit options
{
  key: "app-state",
  driver: jsonAdapter(() => localStorage),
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
        <Badge variant="primary" pill>
          <BadgeIcon aria-hidden="true">
            <BookOpen className="h-3.5 w-3.5" />
          </BadgeIcon>
          Reference
        </Badge>
        <Heading as="h1" className="text-4xl font-bold tracking-tight">
          <span className="brand-gradient-text">API Reference</span>
        </Heading>
        <Paragraph size="lg" className="opacity-80">
          Every export across <Code variant="primary">kalki-ui-store</Code>,{" "}
          <Code variant="info">/core</Code>, and{" "}
          <Code variant="help">/plugins</Code>.
        </Paragraph>
      </div>

      <section className="space-y-4">
        <Heading as="h2" className="text-2xl font-semibold">
          All Exports
        </Heading>
        <Card className="overflow-hidden accent-card-blue">
          <CardContent className="p-0">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Export</TableCell>
                  <TableCell isHeader>Entrypoint</TableCell>
                  <TableCell isHeader>Purpose</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {apiRows.map((row) => (
                  <TableRow key={row.name}>
                    <TableCell className="font-mono text-xs font-medium">
                      {row.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant={row.variant} pill size="sm" className="font-mono">
                        {row.entry}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm opacity-85">
                      {row.description}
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
          Signature Cheat Sheet
        </Heading>
        <Tabs size="sm" aria-label="API signatures">
          <Tab label="Hubs & Hooks" value="hubs">
            <div className="pt-2">
              <CodeBlock title="hubs.ts" language="ts" code={hubSignatures} />
            </div>
          </Tab>
          <Tab label="Plugin Kits" value="plugins">
            <div className="pt-2">
              <CodeBlock title="plugins.ts" language="ts" code={pluginSignatures} />
            </div>
          </Tab>
          <Tab label="Drafts & memoLens" value="core">
            <div className="pt-2">
              <CodeBlock title="core.ts" language="ts" code={coreSignatures} />
            </div>
          </Tab>
        </Tabs>
      </section>
    </div>
  );
}

export default API;
