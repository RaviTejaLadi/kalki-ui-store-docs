import { Play } from "lucide-react";
import { ExampleShowcase } from "@/components/ExampleShowcase";
import { Badge, BadgeIcon } from "kalki-ui/badge";
import { buttonVariants } from "kalki-ui/button";
import { Heading } from "kalki-ui/heading";
import { Paragraph } from "kalki-ui/paragraph";
import { Tab, Tabs } from "kalki-ui/tabs";
import { exampleCodeSnippets } from "@/examples/codeSnippets";
import Counter from "@/examples/Counter";
import TodoList from "@/examples/TodoList";
import ShoppingCart from "@/examples/ShoppingCart";
import ThemeSwitch from "@/examples/ThemeSwitch";
import UserProfile from "@/examples/UserProfile";
import Timer from "@/examples/Timer";
import Notes from "@/examples/Notes";
import TabsExample from "@/examples/Tabs";
import Calculator from "@/examples/Calculator";
import ColorPicker from "@/examples/ColorPicker";
import UndoRedoEditor from "@/examples/UndoRedoEditor";
import AsyncSearch from "@/examples/AsyncSearch";
import ScopedCounters from "@/examples/ScopedCounters";
import NotificationCenter from "@/examples/NotificationCenter";
import DataTableFilter from "@/examples/DataTableFilter";
import MultiStepCheckout from "@/examples/MultiStepCheckout";

const examples = [
  {
    id: "counter",
    title: "Counter",
    description:
      "Minimal reactive hub with flat-equal picked actions and full reset via hub.baseline().",
    category: "Core & Hooks" as const,
    apiBadges: ["buildHub()", "usePick()"],
    fileName: "Counter.tsx",
    code: exampleCodeSnippets.counter,
    component: <Counter />,
  },
  {
    id: "async-search",
    title: "Async Directory Search",
    description:
      "Debounced async query with loading/error states and stale-response race protection.",
    category: "Core & Hooks" as const,
    apiBadges: ["buildHub()", "async"],
    fileName: "AsyncSearch.tsx",
    code: exampleCodeSnippets.asyncSearch,
    component: <AsyncSearch />,
  },
  {
    id: "scoped-hubs",
    title: "Isolated Scoped Hubs",
    description:
      "Independent per-subtree instances created via buildScopedHub() and <Boundary seed={...}>.",
    category: "Core & Hooks" as const,
    apiBadges: ["buildScopedHub()", "Boundary"],
    fileName: "ScopedCounters.tsx",
    code: exampleCodeSnippets.scopedHub,
    component: <ScopedCounters />,
  },
  {
    id: "data-table-filter",
    title: "Filtered Data Table",
    description:
      "Multi-input memoLens() filtering and sorting with a live recomputation counter.",
    category: "Core & Hooks" as const,
    apiBadges: ["buildHub()", "memoLens()"],
    fileName: "DataTableFilter.tsx",
    code: exampleCodeSnippets.dataTable,
    component: <DataTableFilter />,
  },
  {
    id: "user-profile",
    title: "User Profile",
    description:
      "Framework-free core created with buildCore() and consumed in React via useHub().",
    category: "Core & Hooks" as const,
    apiBadges: ["buildCore()", "useHub()"],
    fileName: "UserProfile.tsx",
    code: exampleCodeSnippets.profile,
    component: <UserProfile />,
  },
  {
    id: "timer",
    title: "Timer",
    description:
      "Stable hub method references keep useEffect intervals clean with no stale closures.",
    category: "Core & Hooks" as const,
    apiBadges: ["buildHub()"],
    fileName: "Timer.tsx",
    code: exampleCodeSnippets.timer,
    component: <Timer />,
  },
  {
    id: "notification-inbox",
    title: "Notification Inbox",
    description:
      "Unread badge derived via memoLens() with a live watchLensKit() transition log.",
    category: "Plugin Kits" as const,
    apiBadges: ["watchLensKit()", "memoLens()"],
    fileName: "NotificationCenter.tsx",
    code: exampleCodeSnippets.notifications,
    component: <NotificationCenter />,
  },
  {
    id: "checkout-wizard",
    title: "Multi-Step Checkout",
    description:
      "3-step wizard with per-step validation, error deletion via draftKit(), and saveKit() persistence.",
    category: "Plugin Kits" as const,
    apiBadges: ["saveKit()", "draftKit()"],
    fileName: "MultiStepCheckout.tsx",
    code: exampleCodeSnippets.checkout,
    component: <MultiStepCheckout />,
  },
  {
    id: "undo-redo-editor",
    title: "Undo / Redo Editor",
    description:
      "Bounded snapshot history stack for instant undo, redo, and baseline reset.",
    category: "Plugin Kits" as const,
    apiBadges: ["draftKit()", "baseline()"],
    fileName: "UndoRedoEditor.tsx",
    code: exampleCodeSnippets.undoRedo,
    component: <UndoRedoEditor />,
  },
  {
    id: "todo-list",
    title: "Todo List",
    description:
      "Push, toggle, and filter tasks cleanly using draftKit() copy-on-write updates.",
    category: "Plugin Kits" as const,
    apiBadges: ["draftKit()"],
    fileName: "TodoList.tsx",
    code: exampleCodeSnippets.todos,
    component: <TodoList />,
  },
  {
    id: "shopping-cart",
    title: "Shopping Cart",
    description:
      "Combine draftKit() updates with a memoLens() derived total that skips wasted recomputations.",
    category: "Plugin Kits" as const,
    apiBadges: ["draftKit()", "memoLens()"],
    fileName: "ShoppingCart.tsx",
    code: exampleCodeSnippets.cart,
    component: <ShoppingCart />,
  },
  {
    id: "saved-preferences",
    title: "Saved Preferences",
    description:
      "Stack inspectKit() and saveKit() with pick() so only user settings persist to localStorage.",
    category: "Plugin Kits" as const,
    apiBadges: ["saveKit()", "inspectKit()"],
    fileName: "ThemeSwitch.tsx",
    code: exampleCodeSnippets.theme,
    component: <ThemeSwitch />,
  },
  {
    id: "notes",
    title: "Notes",
    description:
      "Full create, edit, select, and delete CRUD flow modeled cleanly inside one compact hub.",
    category: "Plugin Kits" as const,
    apiBadges: ["draftKit()"],
    fileName: "Notes.tsx",
    code: exampleCodeSnippets.notes,
    component: <Notes />,
  },
  {
    id: "controlled-tabs",
    title: "Controlled Tabs",
    description:
      "Drive kalki-ui Tabs externally from a draftKit()-powered hub.",
    category: "Plugin Kits" as const,
    apiBadges: ["draftKit()"],
    fileName: "ControlledTabs.tsx",
    code: exampleCodeSnippets.tabs,
    component: <TabsExample />,
  },
  {
    id: "calculator",
    title: "Calculator",
    description:
      "Multi-step arithmetic state machine with instant reset via hub.baseline().",
    category: "Plugin Kits" as const,
    apiBadges: ["draftKit()", "baseline()"],
    fileName: "Calculator.tsx",
    code: exampleCodeSnippets.calculator,
    component: <Calculator />,
  },
  {
    id: "color-picker",
    title: "Color Picker",
    description:
      "Update RGB channels and push/shift saved swatches directly inside draft callbacks.",
    category: "Plugin Kits" as const,
    apiBadges: ["draftKit()"],
    fileName: "ColorPicker.tsx",
    code: exampleCodeSnippets.colorPicker,
    component: <ColorPicker />,
  },
];

function renderList(items: typeof examples) {
  return (
    <div className="space-y-8 pt-2">
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={buttonVariants({
              variant: item.category === "Core & Hooks" ? "info" : "help",
              size: "xs",
              rounded: true,
            })}
          >
            {item.title}
          </a>
        ))}
      </div>

      <hr className="k-divider" />

      <div className="space-y-8">
        {items.map((item) => (
          <ExampleShowcase
            key={item.id}
            id={item.id}
            title={item.title}
            description={item.description}
            category={item.category}
            apiBadges={item.apiBadges}
            fileName={item.fileName}
            code={item.code}
          >
            {item.component}
          </ExampleShowcase>
        ))}
      </div>
    </div>
  );
}

function Examples() {
  const coreExamples = examples.filter((e) => e.category === "Core & Hooks");
  const kitExamples = examples.filter((e) => e.category === "Plugin Kits");

  return (
    <div className="max-w-6xl space-y-8">
      <div className="space-y-3">
        <Badge variant="success" pill>
          <BadgeIcon aria-hidden="true">
            <Play className="h-3.5 w-3.5" />
          </BadgeIcon>
          Interactive Playground
        </Badge>
        <Heading as="h1" className="text-4xl font-bold tracking-tight">
          <span className="brand-gradient-text">
            Live Examples ({examples.length})
          </span>
        </Heading>
        <Paragraph size="lg" className="max-w-3xl opacity-80">
          Sixteen colorful, interactive kalki-ui widgets — each paired with
          standalone copy-pasteable usage code. Switch any card between{" "}
          <strong>Split</strong>, <strong>Preview</strong>, and{" "}
          <strong>Code</strong>.
        </Paragraph>
      </div>

      <Tabs size="md" aria-label="Filter examples">
        <Tab label={`All (${examples.length})`} value="all">
          {renderList(examples)}
        </Tab>
        <Tab label={`Core & Hooks (${coreExamples.length})`} value="core">
          {renderList(coreExamples)}
        </Tab>
        <Tab label={`Plugin Kits (${kitExamples.length})`} value="kits">
          {renderList(kitExamples)}
        </Tab>
      </Tabs>
    </div>
  );
}

export default Examples;
