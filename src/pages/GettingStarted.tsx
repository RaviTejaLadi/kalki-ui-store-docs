import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Rocket,
  Terminal,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const step1Hub = `// src/hubs/useCounterHub.ts
import { buildHub } from "kalki-ui-store";

interface CounterHub {
  count: number;
  step: number;
  setStep: (step: number) => void;
  bump: () => void;
  drop: () => void;
  reset: () => void;
}

export const useCounterHub = buildHub<CounterHub>((patch, read, hub) => ({
  count: 0,
  step: 1,
  setStep: (step) => patch({ step }),
  // Function form receives the latest snapshot
  bump: () => patch((now) => ({ count: now.count + now.step })),
  // Or read directly at any time
  drop: () => patch({ count: read().count - read().step }),
  // Pass \`true\` as the 2nd arg to replace the entire snapshot
  reset: () => patch(hub.baseline(), true),
}));`;

const step2Component = `// src/components/Counter.tsx
import { useCounterHub } from "../hubs/useCounterHub";

export function Counter() {
  // Each lens subscribes to a single value so renders stay surgical
  const count = useCounterHub((s) => s.count);
  const bump = useCounterHub((s) => s.bump);
  const drop = useCounterHub((s) => s.drop);
  const reset = useCounterHub((s) => s.reset);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={drop}>-</button>
      <button onClick={bump}>+</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}`;

const step3Outside = `// src/utils/telemetry.ts — works OUTSIDE React components
import { useCounterHub } from "../hubs/useCounterHub";

export function logCount() {
  const { count } = useCounterHub.read();
  console.log("Current count:", count);
}

export function setCountDirectly(next: number) {
  useCounterHub.patch({ count: next });
}

// Watch every snapshot transition outside React
const stop = useCounterHub.watch((next, prev) => {
  console.log("Transition:", prev.count, "->", next.count);
});

// Call stop() when cleaning up, or useCounterHub.teardown() to remove all watchers.`;

const step4Core = `// src/hubs/sessionCore.ts — framework-free core consumed via useHub()
import { buildCore, useHub } from "kalki-ui-store";

export const sessionCore = buildCore<{
  token: string | null;
  signIn: (token: string) => void;
  signOut: () => void;
}>((patch) => ({
  token: null,
  signIn: (token) => patch({ token }),
  signOut: () => patch({ token: null }),
}));

// Use inside any React component
export function SessionBadge() {
  const token = useHub(sessionCore, (s) => s.token);
  return <span>{token ? "Signed in" : "Guest"}</span>;
}`;

function GettingStarted() {
  return (
    <div className="max-w-4xl space-y-10">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Rocket className="h-3.5 w-3.5" />
            Quick Start
          </Badge>
          <Badge variant="outline">~4 min read</Badge>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Getting Started</h1>
        <p className="text-lg text-muted-foreground">
          Install{" "}
          <code className="font-mono text-base text-foreground">
            kalki-ui-store
          </code>{" "}
          and build your first reactive hub step by step.
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            1. Installation
          </h2>
        </div>
        <Tabs defaultValue="npm">
          <TabsList>
            <TabsTrigger value="npm">npm</TabsTrigger>
            <TabsTrigger value="pnpm">pnpm</TabsTrigger>
            <TabsTrigger value="yarn">yarn</TabsTrigger>
            <TabsTrigger value="bun">bun</TabsTrigger>
          </TabsList>
          <TabsContent value="npm">
            <CodeBlock code="npm install kalki-ui-store" language="bash" title="terminal" />
          </TabsContent>
          <TabsContent value="pnpm">
            <CodeBlock code="pnpm add kalki-ui-store" language="bash" title="terminal" />
          </TabsContent>
          <TabsContent value="yarn">
            <CodeBlock code="yarn add kalki-ui-store" language="bash" title="terminal" />
          </TabsContent>
          <TabsContent value="bun">
            <CodeBlock code="bun add kalki-ui-store" language="bash" title="terminal" />
          </TabsContent>
        </Tabs>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Zero runtime dependencies</AlertTitle>
          <AlertDescription>
            Requires only{" "}
            <code className="font-mono text-xs">react &gt;= 16.8.0</code>. In
            React 18 &amp; 19 it uses native{" "}
            <code className="font-mono text-xs">useSyncExternalStore</code> with
            SSR snapshots from{" "}
            <code className="font-mono text-xs">hub.baseline()</code>; in React
            16.8 / 17 it falls back cleanly.
          </AlertDescription>
        </Alert>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            2. Build your first Hub
          </h2>
          <p className="text-sm text-muted-foreground">
            Pass a setup function receiving{" "}
            <code className="font-mono text-foreground">(patch, read, hub)</code>.
            Plain partial objects passed to{" "}
            <code className="font-mono text-foreground">patch()</code> merge
            shallowly — pass{" "}
            <code className="font-mono text-foreground">true</code> to replace
            the whole snapshot.
          </p>
        </div>

        <CodeBlock title="src/hubs/useCounterHub.ts" language="ts" code={step1Hub} />
        <CodeBlock title="src/components/Counter.tsx" language="tsx" code={step2Component} />
        <CodeBlock title="src/utils/telemetry.ts" language="ts" code={step3Outside} />

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Wrap object/array lenses with usePick()</AlertTitle>
          <AlertDescription>
            Returning a new object like{" "}
            <code className="font-mono text-xs">
              useCounterHub((s) =&gt; (&#123; count: s.count, bump: s.bump &#125;))
            </code>{" "}
            allocates a fresh reference on every update. Wrap it in{" "}
            <code className="font-mono text-xs">usePick(...)</code> or use
            separate primitive lenses instead.
          </AlertDescription>
        </Alert>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            3. Framework-free Cores with useHub()
          </h2>
          <p className="text-sm text-muted-foreground">
            When you want to create state in pure TypeScript modules without
            importing React, use{" "}
            <code className="font-mono text-foreground">buildCore()</code> from{" "}
            <code className="font-mono text-foreground">kalki-ui-store/core</code>{" "}
            and connect components with{" "}
            <code className="font-mono text-foreground">useHub()</code>.
          </p>
        </div>
        <CodeBlock title="src/hubs/sessionCore.ts" language="tsx" code={step4Core} />
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Package Entrypoints
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: "kalki-ui-store",
              tag: "Full Bundle",
              desc: "React helpers (buildHub, useHub, usePick, buildScopedHub) plus every core and plugin export.",
            },
            {
              title: "kalki-ui-store/core",
              tag: "Zero React",
              desc: "Framework-agnostic engine: buildCore, isFlatEqual, memoLens, rewrite, isDrafted, unwrapDraft, rawValue, freezeOutput.",
            },
            {
              title: "kalki-ui-store/plugins",
              tag: "Plugin Kits",
              desc: "Composable enhancers: draftKit, saveKit, jsonAdapter, inspectKit, watchLensKit, and traceKit.",
            },
          ].map((pkg) => (
            <Card key={pkg.title}>
              <CardHeader>
                <Badge variant="secondary" className="w-fit">
                  {pkg.tag}
                </Badge>
                <CardTitle className="pt-1 font-mono text-sm">
                  {pkg.title}
                </CardTitle>
                <CardDescription>{pkg.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">FAQ</h2>
        <Accordion type="single" collapsible className="w-full rounded-lg border px-4">
          <AccordionItem value="provider">
            <AccordionTrigger>Do I need a Provider component?</AccordionTrigger>
            <AccordionContent>
              No. Hubs created with{" "}
              <code className="font-mono text-xs">buildHub()</code> work in any
              component directly. Reach for{" "}
              <code className="font-mono text-xs">buildScopedHub()</code> and
              its <code className="font-mono text-xs">&lt;Boundary&gt;</code>{" "}
              only when you need isolated instances for SSR requests, reusable
              widgets, or parallel tests.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="drafts">
            <AccordionTrigger>How does draft editing work with zero dependencies?</AccordionTrigger>
            <AccordionContent>
              <code className="font-mono text-xs">rewrite()</code> and{" "}
              <code className="font-mono text-xs">draftKit()</code> use a
              built-in copy-on-write Proxy engine supporting plain objects,
              arrays, <code className="font-mono text-xs">Map</code>,{" "}
              <code className="font-mono text-xs">Set</code>, and frozen inputs
              while keeping untouched branches referentially identical.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="reset" className="border-b-0">
            <AccordionTrigger>How do I reset a hub back to its starting snapshot?</AccordionTrigger>
            <AccordionContent>
              Call{" "}
              <code className="font-mono text-xs">
                patch(hub.baseline(), true)
              </code>{" "}
              inside any hub method (or{" "}
              <code className="font-mono text-xs">
                myHub.patch(myHub.baseline(), true)
              </code>{" "}
              outside React). The <code className="font-mono text-xs">true</code>{" "}
              flag replaces the entire snapshot cleanly, including removing any
              dynamically added keys.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-muted/40 p-4">
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle2 className="h-4 w-4 text-foreground" />
          <span>Next, explore lenses, plugin kits, draft rewrites, and SSR boundaries.</span>
        </div>
        <Button asChild size="sm" className="gap-1.5">
          <Link to="/core-concepts">
            Core Concepts
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default GettingStarted;
