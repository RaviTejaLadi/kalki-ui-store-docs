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
  // Re-renders ONLY when name or email changes — ignores unreadCount!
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

// Curried buildHub<PrefsHub>()(...) preserves every plugin's type augmentation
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

// Targeted lens watcher (enabled by watchLensKit):
usePrefsHub.watch(
  (s) => s.sidebar.open,
  (isOpen, wasOpen) => console.log("Sidebar:", wasOpen, "->", isOpen),
  { immediate: true }
);

// Persistence handle (enabled by saveKit):
usePrefsHub.storage.isReady();
// usePrefsHub.storage.restore();
// usePrefsHub.storage.wipe();`;

const rewriteSnippet = `import { rewrite, isDrafted, unwrapDraft, rawValue } from "kalki-ui-store";

const snapshot = {
  profile: { name: "Ada", skills: ["math"] },
  layout: { compact: true },
};

const updated = rewrite(snapshot, (draft) => {
  console.log(isDrafted(draft));            // true
  console.log(rawValue(draft));             // exact \`snapshot\` reference
  draft.profile.skills.push("compilers");
  console.log(unwrapDraft(draft.profile));  // plain copy safe to log
});

console.log(updated === snapshot);                // false
console.log(updated.layout === snapshot.layout);  // true (structural sharing)
console.log(snapshot.profile.skills);             // ["math"] (untouched)`;

const memoLensSnippet = `import { memoLens, buildHub } from "kalki-ui-store";

interface Item {
  id: number;
  label: string;
  done: boolean;
}

const useListHub = buildHub<{
  items: Item[];
  query: string;
}>(() => ({
  items: [],
  query: "",
}));

// Recomputes ONLY when items or query changes
const visibleItems = memoLens(
  (s: { items: Item[]; query: string }) => s.items,
  (s) => s.query,
  (items, query) => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.label.toLowerCase().includes(q)) : items;
  }
);

export function FilteredCount() {
  const count = useListHub((s) => visibleItems(s).length);
  return <span>{count} visible</span>;
}`;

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
}

function PanelButton() {
  const heading = PanelHub.useHub((s) => s.heading);
  const open = PanelHub.useHub((s) => s.open);
  const toggle = PanelHub.useHub((s) => s.toggle);

  return (
    <button onClick={toggle}>
      {heading}: {open ? "Open" : "Closed"}
    </button>
  );
}`;

function CoreConcepts() {
  return (
    <div className="max-w-4xl space-y-10">
      <div className="space-y-3">
        <Badge variant="secondary" className="gap-1">
          <Lightbulb className="h-3.5 w-3.5" />
          Architecture &amp; Patterns
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight">Core Concepts</h1>
        <p className="text-lg text-muted-foreground">
          Master lenses, plugin kits, copy-on-write rewrites, memoized derived
          computations, and scoped SSR boundaries.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Lenses &amp; Flat Equality
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Components only re-render when the value returned by their lens
          changes according to{" "}
          <code className="font-mono text-foreground">Object.is</code> (or a
          custom comparator such as{" "}
          <code className="font-mono text-foreground">isFlatEqual</code>). Wrap
          multi-field object or array lenses in{" "}
          <code className="font-mono text-foreground">usePick()</code>.
        </p>
        <CodeBlock title="AccountLabel.tsx" language="tsx" code={pickExample} />
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Composable Plugin Kits
          </h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Every plugin kit wraps a hub setup function cleanly. Use curried{" "}
          <code className="font-mono text-foreground">buildHub&lt;T&gt;()(...)</code>{" "}
          so TypeScript carries{" "}
          <code className="font-mono text-foreground">.storage</code>, lens{" "}
          <code className="font-mono text-foreground">.watch()</code>, and
          draft-enabled <code className="font-mono text-foreground">patch()</code>{" "}
          types through every layer.
        </p>
        <CodeBlock title="usePrefsHub.ts" language="ts" code={kitComposition} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { name: "draftKit()", desc: "Mutate drafts inside patch((draft) => ...); deletions via delete draft.key are preserved." },
            { name: "saveKit()", desc: "Sync or async storage via jsonAdapter(), field picking, versioning, upgrades, and hub.storage." },
            { name: "inspectKit()", desc: "Connects to browser DevTools time-travel with tagged patches, RESET, ROLLBACK, and JUMP_TO_STATE." },
            { name: "watchLensKit()", desc: "Adds hub.watch(lens, listener, { compare, immediate }) for surgical outside-React listeners." },
            { name: "traceKit()", desc: "Grouped console traces displaying before/after snapshots, tag name, and patch duration." },
            { name: "jsonAdapter()", desc: "Wraps localStorage, sessionStorage, or async storages with safe SSR and privacy-mode guards." },
          ].map((kit) => (
            <Card key={kit.name}>
              <CardHeader className="p-4">
                <CardTitle className="font-mono text-sm">{kit.name}</CardTitle>
                <CardDescription className="text-xs">{kit.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Workflow className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            Draft Rewrites &amp; Memoized Lenses
          </h2>
        </div>
        <Tabs defaultValue="rewrite">
          <TabsList>
            <TabsTrigger value="rewrite">rewrite() Draft Engine</TabsTrigger>
            <TabsTrigger value="memo">memoLens() Derived Values</TabsTrigger>
          </TabsList>
          <TabsContent value="rewrite">
            <CodeBlock title="rewriteExample.ts" language="ts" code={rewriteSnippet} />
          </TabsContent>
          <TabsContent value="memo">
            <CodeBlock title="memoLensExample.tsx" language="tsx" code={memoLensSnippet} />
          </TabsContent>
        </Tabs>

        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertTitle>One update style per rewrite callback</AlertTitle>
          <AlertDescription>
            Inside <code className="font-mono text-xs">rewrite()</code> or a{" "}
            <code className="font-mono text-xs">draftKit()</code> callback,
            either mutate <code className="font-mono text-xs">draft</code> in
            place OR return a new value — doing both throws an error so updates
            are never silently lost.
          </AlertDescription>
        </Alert>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Box className="h-5 w-5" />
          <h2 className="text-2xl font-semibold tracking-tight">
            SSR &amp; Scoped Subtree Boundaries
          </h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Need independent hub instances for SSR requests, repeatable UI cards,
          or isolated tests?{" "}
          <code className="font-mono text-foreground">buildScopedHub()</code>{" "}
          returns <code className="font-mono text-foreground">Boundary</code>,{" "}
          <code className="font-mono text-foreground">useHub</code>, and{" "}
          <code className="font-mono text-foreground">useCore</code>.
        </p>
        <CodeBlock title="PanelHub.tsx" language="tsx" code={scopedSnippet} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-muted/40 p-4">
        <span className="text-sm">
          See complete patterns for auth sessions, carts, and forms next.
        </span>
        <Button asChild size="sm" className="gap-1.5">
          <Link to="/use-cases">
            Real-World Use Cases
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default CoreConcepts;
