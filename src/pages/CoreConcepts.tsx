import { Link } from "react-router-dom";
import {
  ArrowRight,
  Box,
  Layers,
  Lightbulb,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Alert, AlertBody, AlertHeader } from "kalki-ui/alert";
import { Badge, BadgeIcon } from "kalki-ui/badge";
import { buttonVariants } from "kalki-ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";
import { Heading } from "kalki-ui/heading";
import { Paragraph } from "kalki-ui/paragraph";
import { Tab, Tabs } from "kalki-ui/tabs";

const pickExample = `import { buildHub, usePick } from "kalki-ui-store";

const useAccountHub = buildHub<{
  name: string;
  email: string;
  unreadCount: number;
}>(() => ({
  name: "Ada Lovelace",
  email: "ada@example.com",
  unreadCount: 0,
}));

function AccountLabel() {
  const { name, email } = useAccountHub(
    usePick((s) => ({ name: s.name, email: s.email }))
  );

  return <span>{name} ({email})</span>;
}`;

const kitComposition = `import {
  buildHub,
  draftKit,
  saveKit,
  inspectKit,
  watchLensKit,
  traceKit,
  jsonAdapter,
} from "kalki-ui-store";

interface PrefsHub {
  density: "comfortable" | "compact";
  sidebar: { open: boolean };
  toggleSidebar: () => void;
  setDensity: (density: "comfortable" | "compact") => void;
}

export const usePrefsHub = buildHub<PrefsHub>()(
  traceKit(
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
                "prefs/toggleSidebar"
              ),
            setDensity: (density) =>
              patch({ density }, false, "prefs/setDensity"),
          }))
        ),
        {
          key: "app-prefs",
          version: 1,
          driver: jsonAdapter(() => localStorage),
          pick: (s) => ({ density: s.density, sidebar: s.sidebar }),
          upgrade: (saved, fromVersion) => {
            if (fromVersion === 0) {
              return { ...(saved as object), density: "comfortable" };
            }
            return saved as Pick<PrefsHub, "density" | "sidebar">;
          },
        }
      ),
      { label: "PrefsHub" }
    ),
    { label: "PrefsHub", active: false }
  )
);

usePrefsHub.watch(
  (s) => s.sidebar.open,
  (isOpen, wasOpen) => console.log("Sidebar:", wasOpen, "->", isOpen),
  { immediate: true }
);`;

const rewriteSnippet = `import { rewrite, isDrafted, unwrapDraft, rawValue } from "kalki-ui-store";

const snapshot = {
  profile: { name: "Ada", skills: ["math"] },
  layout: { compact: true },
};

const updated = rewrite(snapshot, (draft) => {
  console.log(isDrafted(draft));
  console.log(rawValue(draft));
  draft.profile.skills.push("compilers");
  console.log(unwrapDraft(draft.profile));
});

console.log(updated === snapshot);                // false
console.log(updated.layout === snapshot.layout);  // true (structural sharing)`;

const memoLensSnippet = `import { memoLens, buildHub } from "kalki-ui-store";

interface Item {
  id: number;
  label: string;
  done: boolean;
}

const useListHub = buildHub<{ items: Item[]; query: string }>(() => ({
  items: [],
  query: "",
}));

const visibleItems = memoLens(
  (s: { items: Item[]; query: string }) => s.items,
  (s) => s.query,
  (items, query) => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.label.toLowerCase().includes(q)) : items;
  }
);`;

const scopedSnippet = `import { buildScopedHub } from "kalki-ui-store";

const PanelHub = buildScopedHub<{
  open: boolean;
  heading: string;
  toggle: () => void;
}>((patch) => ({
  open: false,
  heading: "Details",
  toggle: () => patch((now) => ({ open: !now.open })),
}));

export function Page() {
  return (
    <>
      <PanelHub.Boundary seed={{ heading: "Billing" }}>
        <PanelButton />
      </PanelHub.Boundary>
      <PanelHub.Boundary seed={{ heading: "Security" }}>
        <PanelButton />
      </PanelHub.Boundary>
    </>
  );
}`;

const kitCards: Array<{
  name: string;
  variant: "help" | "primary" | "info" | "success" | "warning" | "secondary";
  accent: string;
  desc: string;
}> = [
  { name: "draftKit()", variant: "help", accent: "accent-card-violet", desc: "Mutate drafts inside patch((draft) => ...); deletions via delete draft.key are preserved." },
  { name: "saveKit()", variant: "primary", accent: "accent-card-blue", desc: "Sync or async storage via jsonAdapter(), field picking, versioning, upgrades, and hub.storage." },
  { name: "inspectKit()", variant: "info", accent: "accent-card-cyan", desc: "Connects to browser DevTools time-travel with tagged patches, RESET, ROLLBACK, and JUMP_TO_STATE." },
  { name: "watchLensKit()", variant: "success", accent: "accent-card-emerald", desc: "Adds hub.watch(lens, listener, { compare, immediate }) for surgical outside-React listeners." },
  { name: "traceKit()", variant: "warning", accent: "accent-card-amber", desc: "Grouped console traces displaying before/after snapshots, tag name, and patch duration." },
  { name: "jsonAdapter()", variant: "secondary", accent: "accent-card-blue", desc: "Wraps localStorage, sessionStorage, or async storages with safe SSR and privacy-mode guards." },
];

function CoreConcepts() {
  return (
    <div className="max-w-4xl space-y-10">
      <div className="space-y-3">
        <Badge variant="help" pill>
          <BadgeIcon aria-hidden="true">
            <Lightbulb className="h-3.5 w-3.5" />
          </BadgeIcon>
          Architecture &amp; Patterns
        </Badge>
        <Heading as="h1" className="text-4xl font-bold tracking-tight">
          <span className="brand-gradient-text">Core Concepts</span>
        </Heading>
        <Paragraph size="lg" className="opacity-80">
          Master lenses, plugin kits, copy-on-write rewrites, memoized derived
          computations, and scoped SSR boundaries.
        </Paragraph>
      </div>

      <section className="space-y-4">
        <Heading as="h2" className="text-2xl font-semibold">
          Lenses &amp; Flat Equality
        </Heading>
        <Paragraph className="opacity-80">
          Components only re-render when the value returned by their lens
          changes according to <Code variant="secondary">Object.is</Code> (or{" "}
          <Code variant="info">isFlatEqual</Code>). Wrap multi-field object or
          array lenses in <Code variant="primary">usePick()</Code>.
        </Paragraph>
        <CodeBlock title="AccountLabel.tsx" language="tsx" code={pickExample} />
      </section>

      <hr className="k-divider" />

      <section className="space-y-4">
        <Heading as="h2" className="flex items-center gap-2 text-2xl font-semibold">
          <Layers className="h-5 w-5" />
          Composable Plugin Kits
        </Heading>
        <Paragraph className="opacity-80">
          Use curried <Code variant="help">{"buildHub<T>()(...)"}</Code> so
          TypeScript carries <Code variant="primary">.storage</Code>, lens{" "}
          <Code variant="success">.watch()</Code>, and draft-enabled{" "}
          <Code variant="help">patch()</Code> types through every layer.
        </Paragraph>
        <CodeBlock title="usePrefsHub.ts" language="ts" code={kitComposition} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kitCards.map((kit) => (
            <Card key={kit.name} className={kit.accent}>
              <CardHeader>
                <Badge variant={kit.variant} size="sm" className="w-fit font-mono">
                  {kit.name}
                </Badge>
                <CardDescription className="pt-1.5 text-xs">
                  {kit.desc}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <hr className="k-divider" />

      <section className="space-y-4">
        <Heading as="h2" className="flex items-center gap-2 text-2xl font-semibold">
          <Workflow className="h-5 w-5" />
          Draft Rewrites &amp; Memoized Lenses
        </Heading>
        <Tabs size="sm" aria-label="Core utilities">
          <Tab label="rewrite() Draft Engine" value="rewrite">
            <div className="pt-2">
              <CodeBlock title="rewriteExample.ts" language="ts" code={rewriteSnippet} />
            </div>
          </Tab>
          <Tab label="memoLens() Derived Values" value="memo">
            <div className="pt-2">
              <CodeBlock title="memoLensExample.ts" language="ts" code={memoLensSnippet} />
            </div>
          </Tab>
        </Tabs>

        <Alert variant="warning">
          <AlertHeader className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            <span>One update style per rewrite callback</span>
          </AlertHeader>
          <AlertBody>
            Inside <Code variant="help">rewrite()</Code> or a{" "}
            <Code variant="help">draftKit()</Code> callback, either mutate{" "}
            <Code variant="secondary">draft</Code> in place OR return a new
            value — doing both throws an error so updates are never silently lost.
          </AlertBody>
        </Alert>
      </section>

      <hr className="k-divider" />

      <section className="space-y-4">
        <Heading as="h2" className="flex items-center gap-2 text-2xl font-semibold">
          <Box className="h-5 w-5" />
          SSR &amp; Scoped Subtree Boundaries
        </Heading>
        <Paragraph className="opacity-80">
          Need independent hub instances for SSR requests, repeatable UI cards,
          or isolated tests? <Code variant="warning">buildScopedHub()</Code>{" "}
          returns <Code variant="primary">Boundary</Code>,{" "}
          <Code variant="info">useHub</Code>, and{" "}
          <Code variant="secondary">useCore</Code>.
        </Paragraph>
        <CodeBlock title="PanelHub.tsx" language="tsx" code={scopedSnippet} />
      </section>

      <Card className="accent-card-blue">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm">
            See complete patterns for auth sessions, carts, WebSockets, and forms next.
          </span>
          <Link
            to="/use-cases"
            className={buttonVariants({ variant: "primary", size: "sm", rounded: true })}
          >
            <span>Real-World Use Cases</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
      </Card>
    </div>
  );
}

export default CoreConcepts;
