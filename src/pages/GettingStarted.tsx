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
  AccordionBody,
  AccordionHeader,
  AccordionItem,
} from "kalki-ui/accordion";
import { Alert, AlertBody, AlertHeader } from "kalki-ui/alert";
import { Badge, BadgeIcon } from "kalki-ui/badge";
import { buttonVariants } from "kalki-ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";
import { Heading } from "kalki-ui/heading";
import { Paragraph } from "kalki-ui/paragraph";
import { Stepper } from "kalki-ui/stepper";
import { Tab, Tabs } from "kalki-ui/tabs";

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
  bump: () => patch((now) => ({ count: now.count + now.step })),
  drop: () => patch({ count: read().count - read().step }),
  reset: () => patch(hub.baseline(), true),
}));`;

const step2Component = `// src/components/Counter.tsx
import { useCounterHub } from "../hubs/useCounterHub";

export function Counter() {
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

const stop = useCounterHub.watch((next, prev) => {
  console.log("Transition:", prev.count, "->", next.count);
});
// stop() removes this watcher; useCounterHub.teardown() removes all watchers.`;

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

export function SessionBadge() {
  const token = useHub(sessionCore, (s) => s.token);
  return <span>{token ? "Signed in" : "Guest"}</span>;
}`;

function GettingStarted() {
  return (
    <div className="max-w-4xl space-y-10">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" pill>
            <BadgeIcon aria-hidden="true">
              <Rocket className="h-3.5 w-3.5" />
            </BadgeIcon>
            Quick Start
          </Badge>
          <Badge variant="success" pill>
            ~4 min read
          </Badge>
        </div>
        <Heading as="h1" className="text-4xl font-bold tracking-tight">
          <span className="brand-gradient-text">Getting Started</span>
        </Heading>
        <Paragraph size="lg" className="opacity-80">
          Install <Code variant="primary">kalki-ui-store</Code> and build your
          first reactive hub step by step.
        </Paragraph>
      </div>

      <section className="space-y-4">
        <Heading as="h2" className="flex items-center gap-2 text-2xl font-semibold">
          <Terminal className="h-5 w-5" />
          1. Installation
        </Heading>
        <Tabs size="sm" aria-label="Package manager">
          <Tab label="npm" value="npm">
            <div className="pt-2">
              <CodeBlock code="npm install kalki-ui-store" language="bash" title="terminal" />
            </div>
          </Tab>
          <Tab label="pnpm" value="pnpm">
            <div className="pt-2">
              <CodeBlock code="pnpm add kalki-ui-store" language="bash" title="terminal" />
            </div>
          </Tab>
          <Tab label="yarn" value="yarn">
            <div className="pt-2">
              <CodeBlock code="yarn add kalki-ui-store" language="bash" title="terminal" />
            </div>
          </Tab>
          <Tab label="bun" value="bun">
            <div className="pt-2">
              <CodeBlock code="bun add kalki-ui-store" language="bash" title="terminal" />
            </div>
          </Tab>
        </Tabs>

        <Alert variant="info">
          <AlertHeader className="flex items-center gap-2">
            <Info className="h-4 w-4" />
            <span>Zero runtime dependencies</span>
          </AlertHeader>
          <AlertBody>
            Requires only <Code variant="info">react &gt;= 16.8.0</Code>. In
            React 18 &amp; 19 it uses native{" "}
            <Code variant="info">useSyncExternalStore</Code> with SSR snapshots
            from <Code variant="primary">hub.baseline()</Code>; in React 16.8 /
            17 it falls back cleanly.
          </AlertBody>
        </Alert>
      </section>

      <hr className="k-divider" />

      <section className="space-y-4">
        <Heading as="h2" className="text-2xl font-semibold">
          2. Guided Walkthrough
        </Heading>
        <Stepper>
          <Stepper.Step title="Define your reactive Hub" status="complete">
            <Stepper.Description>
              Pass a setup function receiving (patch, read, hub). Partial objects
              merge shallowly — pass true to replace the entire snapshot.
            </Stepper.Description>
            <Stepper.CodeBlock language="ts" code={step1Hub} />
          </Stepper.Step>

          <Stepper.Step step="2" title="Read slices inside React" status="current">
            <Stepper.Description>
              Each lens subscribes to a single value so renders stay surgical.
            </Stepper.Description>
            <Stepper.CodeBlock language="tsx" code={step2Component} />
          </Stepper.Step>

          <Stepper.Step step="3" title="Read, patch & watch outside React" status="upcoming">
            <Stepper.Description>
              Use hub.read(), hub.patch(), and hub.watch() from services,
              WebSockets, timers, or utility modules.
            </Stepper.Description>
            <Stepper.CodeBlock language="ts" code={step3Outside} />
          </Stepper.Step>
        </Stepper>

        <Alert variant="danger">
          <AlertHeader className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            <span>Wrap object/array lenses with usePick()</span>
          </AlertHeader>
          <AlertBody>
            Returning a fresh object like{" "}
            <Code variant="danger">
              {"useCounterHub((s) => ({ count: s.count, bump: s.bump }))"}
            </Code>{" "}
            creates a new reference on every update. Wrap it in{" "}
            <Code variant="success">usePick(...)</Code> or select primitive
            fields separately.
          </AlertBody>
        </Alert>
      </section>

      <hr className="k-divider" />

      <section className="space-y-4">
        <Heading as="h2" className="text-2xl font-semibold">
          3. Framework-free Cores with useHub()
        </Heading>
        <Paragraph className="opacity-80">
          When you want pure TypeScript modules without importing React, use{" "}
          <Code variant="info">buildCore()</Code> from{" "}
          <Code variant="primary">kalki-ui-store/core</Code> and connect
          components via <Code variant="info">useHub()</Code>.
        </Paragraph>
        <CodeBlock title="src/hubs/sessionCore.ts" language="tsx" code={step4Core} />
      </section>

      <hr className="k-divider" />

      <section className="space-y-4">
        <Heading as="h2" className="text-2xl font-semibold">
          Package Entrypoints
        </Heading>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: "kalki-ui-store",
              tag: "Full Bundle",
              variant: "primary" as const,
              accent: "accent-card-blue",
              desc: "React helpers (buildHub, useHub, usePick, buildScopedHub) plus every core and plugin export.",
            },
            {
              title: "kalki-ui-store/core",
              tag: "Zero React",
              variant: "info" as const,
              accent: "accent-card-cyan",
              desc: "Framework-agnostic engine: buildCore, isFlatEqual, memoLens, rewrite, isDrafted, unwrapDraft, rawValue, freezeOutput.",
            },
            {
              title: "kalki-ui-store/plugins",
              tag: "Plugin Kits",
              variant: "help" as const,
              accent: "accent-card-violet",
              desc: "Composable enhancers: draftKit, saveKit, jsonAdapter, inspectKit, watchLensKit, and traceKit.",
            },
          ].map((pkg) => (
            <Card key={pkg.title} className={pkg.accent}>
              <CardHeader>
                <Badge variant={pkg.variant} pill size="sm" className="w-fit">
                  {pkg.tag}
                </Badge>
                <CardTitle className="pt-2 font-mono text-sm">
                  {pkg.title}
                </CardTitle>
                <CardDescription>{pkg.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <Heading as="h2" className="text-2xl font-semibold">
          FAQ
        </Heading>
        <Accordion type="single" defaultOpenKeys={["provider"]} size="md">
          <AccordionItem>
            <AccordionHeader eventKey="provider">
              Do I need a Provider component?
            </AccordionHeader>
            <AccordionBody eventKey="provider">
              No. Hubs created with <Code variant="primary">buildHub()</Code>{" "}
              work directly in any component. Use{" "}
              <Code variant="warning">buildScopedHub()</Code> and its{" "}
              <Code variant="warning">&lt;Boundary&gt;</Code> only when you need
              isolated instances for SSR requests, reusable widgets, or parallel
              tests.
            </AccordionBody>
          </AccordionItem>
          <AccordionItem>
            <AccordionHeader eventKey="drafts">
              How does draft editing work with zero dependencies?
            </AccordionHeader>
            <AccordionBody eventKey="drafts">
              <Code variant="help">rewrite()</Code> and{" "}
              <Code variant="help">draftKit()</Code> use a built-in
              copy-on-write Proxy engine supporting plain objects, arrays, Map,
              Set, and frozen inputs while keeping untouched branches identical.
            </AccordionBody>
          </AccordionItem>
          <AccordionItem>
            <AccordionHeader eventKey="reset">
              How do I reset a hub back to its starting snapshot?
            </AccordionHeader>
            <AccordionBody eventKey="reset">
              Call <Code variant="success">patch(hub.baseline(), true)</Code>{" "}
              inside any hub method (or{" "}
              <Code variant="success">myHub.patch(myHub.baseline(), true)</Code>{" "}
              outside React). The <Code variant="secondary">true</Code> flag
              replaces the full snapshot cleanly, including removing dynamic keys.
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </section>

      <Card className="accent-card-emerald">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <span>Next, explore lenses, plugin kits, draft rewrites, and SSR boundaries.</span>
          </div>
          <Link
            to="/core-concepts"
            className={buttonVariants({ variant: "primary", size: "sm", rounded: true })}
          >
            <span>Core Concepts</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
      </Card>
    </div>
  );
}

export default GettingStarted;
