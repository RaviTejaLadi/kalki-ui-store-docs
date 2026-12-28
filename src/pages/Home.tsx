import { Link } from "react-router-dom";
import {
  ArrowRight,
  Code as CodeIcon,
  Github,
  Layers,
  Lock,
  Play,
  Sparkles,
  Zap,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { Alert, AlertBody, AlertHeader } from "kalki-ui/alert";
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
import { LinkButton, LinkIcon, LinkText } from "kalki-ui/link-button";
import { Paragraph } from "kalki-ui/paragraph";
import {
  SectionHeader,
  SectionHeaderSubTitle,
  SectionHeaderTitle,
} from "kalki-ui/section-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "kalki-ui/table";
import { Tab, Tabs } from "kalki-ui/tabs";

const quickHubSnippet = `import { buildHub, usePick } from "kalki-ui-store";

interface CounterHub {
  count: number;
  bump: () => void;
  drop: () => void;
  reset: () => void;
}

const useCounterHub = buildHub<CounterHub>((patch, _read, hub) => ({
  count: 0,
  bump: () => patch((now) => ({ count: now.count + 1 })),
  drop: () => patch((now) => ({ count: now.count - 1 })),
  reset: () => patch(hub.baseline(), true),
}));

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

const features: Array<{
  icon: typeof Zap;
  title: string;
  badge: string;
  variant: "primary" | "help" | "info" | "success";
  accent: string;
  description: string;
}> = [
  {
    icon: Zap,
    title: "Zero-Boilerplate Hubs",
    badge: "No Provider",
    variant: "primary",
    accent: "accent-card-blue",
    description:
      "Call buildHub() and read state anywhere with lens functions. Powered by React useSyncExternalStore with a safe fallback for React 16.8–17.",
  },
  {
    icon: Lock,
    title: "Built-In Draft Engine",
    badge: "Zero deps",
    variant: "help",
    accent: "accent-card-violet",
    description:
      "Use rewrite() or draftKit() for direct mutable-style updates with automatic structural sharing — untouched branches keep identical references.",
  },
  {
    icon: Sparkles,
    title: "Composable Plugin Kits",
    badge: "Type-safe",
    variant: "info",
    accent: "accent-card-cyan",
    description:
      "Stack draftKit, saveKit, inspectKit, watchLensKit, and traceKit in any order while preserving full TypeScript inference.",
  },
  {
    icon: Layers,
    title: "SSR & Framework-Free",
    badge: "Modular",
    variant: "success",
    accent: "accent-card-emerald",
    description:
      "Share reactive cores outside React via kalki-ui-store/core or isolate per-subtree and SSR request state using buildScopedHub().",
  },
];

function Home() {
  return (
    <div className="max-w-4xl space-y-12">
      <section className="hero-surface space-y-6 rounded-2xl p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" pill>
            <BadgeIcon aria-hidden="true">
              <Layers className="h-3.5 w-3.5" />
            </BadgeIcon>
            Zero runtime dependencies
          </Badge>
          <Badge variant="info" pill>
            React 16.8 – 19
          </Badge>
          <Badge variant="help" pill>
            ESM + CJS + TypeScript
          </Badge>
          <Badge variant="success" pill>
            Built with kalki-ui
          </Badge>
        </div>

        <Heading as="h1" className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Reactive state hubs for React —{" "}
          <span className="brand-gradient-text">
            fast, vibrant, and distinctly yours.
          </span>
        </Heading>

        <Paragraph size="lg" className="max-w-2xl leading-relaxed opacity-85">
          <Code variant="primary">kalki-ui-store</Code> introduces a clean,
          original vocabulary —{" "}
          <strong>Hub, Core, Lens, Patch, Watch, Rewrite, and Plugin Kits</strong>{" "}
          — built around zero-boilerplate reactivity and predictable TypeScript
          ergonomics.
        </Paragraph>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            to="/getting-started"
            className={buttonVariants({ variant: "primary", size: "lg", rounded: true, raised: true })}
          >
            <CodeIcon className="h-4 w-4" />
            <span>Read the Guide</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/examples"
            className={buttonVariants({ variant: "help", size: "lg", rounded: true })}
          >
            <Play className="h-4 w-4" />
            <span>Try 16 Live Examples</span>
          </Link>
          <LinkButton
            href="https://github.com/RaviTejaLadi/kalki-ui-store"
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            size="lg"
            rounded
          >
            <LinkIcon>
              <Github className="h-4 w-4" />
            </LinkIcon>
            <LinkText>GitHub</LinkText>
          </LinkButton>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader variant="transparent" size="md">
          <SectionHeaderTitle>
            Clean by default, extensible with Plugin Kits
          </SectionHeaderTitle>
          <SectionHeaderSubTitle>
            Start with a single hub in ten lines, then snap on persistence,
            draft editing, DevTools inspection, and lens watchers only when you
            need them.
          </SectionHeaderSubTitle>
        </SectionHeader>

        <Tabs size="md" aria-label="Code preview style">
          <Tab label="Minimal Hub" value="hub" leftIcon={<Zap className="h-3.5 w-3.5" />}>
            <div className="pt-2">
              <CodeBlock
                title="useCounterHub.tsx"
                language="tsx"
                code={quickHubSnippet}
              />
            </div>
          </Tab>
          <Tab label="With Plugin Kits" value="kits" leftIcon={<Sparkles className="h-3.5 w-3.5" />}>
            <div className="pt-2">
              <CodeBlock
                title="useSettingsHub.ts"
                language="ts"
                code={pluginHubSnippet}
              />
            </div>
          </Tab>
        </Tabs>
      </section>

      <hr className="k-divider" />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, badge, variant, accent, description }) => (
          <Card key={title} className={accent}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant={variant} size="md">
                  <BadgeIcon aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </BadgeIcon>
                  {badge}
                </Badge>
              </div>
              <CardTitle className="pt-2 text-lg">{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <SectionHeader variant="transparent" size="md">
          <SectionHeaderTitle>Mental Model at a Glance</SectionHeaderTitle>
          <SectionHeaderSubTitle>
            Five cohesive concepts power the entire library.
          </SectionHeaderSubTitle>
        </SectionHeader>
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell isHeader>Term</TableCell>
                  <TableCell isHeader>API</TableCell>
                  <TableCell isHeader>What it does</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell className="font-semibold">Hub</TableCell>
                  <TableCell>
                    <Code variant="primary">buildHub()</Code>
                  </TableCell>
                  <TableCell>
                    Hook-bound reactive container that works anywhere with no Provider.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Core</TableCell>
                  <TableCell>
                    <Code variant="info">buildCore() + useHub()</Code>
                  </TableCell>
                  <TableCell>
                    Framework-free reactive container usable inside services and React alike.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Lens</TableCell>
                  <TableCell>
                    <Code variant="success">usePick() / memoLens()</Code>
                  </TableCell>
                  <TableCell>
                    Projects only the data a component needs and skips unchanged renders.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Draft Rewrite</TableCell>
                  <TableCell>
                    <Code variant="help">rewrite() / draftKit()</Code>
                  </TableCell>
                  <TableCell>
                    Updates nested objects, arrays, Maps, and Sets safely via copy-on-write.
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-semibold">Scoped Boundary</TableCell>
                  <TableCell>
                    <Code variant="warning">buildScopedHub()</Code>
                  </TableCell>
                  <TableCell>
                    Spawns a fresh hub instance per React subtree or SSR request.
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Alert variant="info">
          <AlertHeader className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span>This docs site runs on kalki-ui + kalki-ui-store</span>
          </AlertHeader>
          <AlertBody>
            The Light / Dark / Auto theme switcher in the header uses{" "}
            <Code variant="primary">buildHub()</Code> together with kalki-ui&apos;s{" "}
            <Code variant="info">Dropdown</Code>, synced with OS preference and
            cross-tab storage events.
          </AlertBody>
        </Alert>
      </section>
    </div>
  );
}

export default Home;
