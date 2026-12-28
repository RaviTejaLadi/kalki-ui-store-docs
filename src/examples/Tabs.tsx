import { buildHub, draftKit } from "kalki-ui-store";
import { Badge } from "kalki-ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Tab, Tabs } from "kalki-ui/tabs";

interface TabItem {
  id: string;
  title: string;
  content: string;
}

interface TabsHub {
  tabs: TabItem[];
  activeId: string;
  setActiveId: (id: string) => void;
}

const useTabsHub = buildHub<TabsHub>()(
  draftKit((patch) => ({
    tabs: [
      {
        id: "overview",
        title: "Overview",
        content:
          "The active tab ID lives inside a draftKit()-powered hub so any sibling component can read or switch tabs effortlessly.",
      },
      {
        id: "drafts",
        title: "Drafts",
        content:
          "Direct assignments like draft.activeId = id create a brand-new immutable snapshot automatically.",
      },
      {
        id: "sharing",
        title: "Sharing",
        content:
          "Untouched arrays like draft.tabs keep the exact same reference thanks to copy-on-write structural sharing.",
      },
    ],
    activeId: "overview",
    setActiveId: (id) =>
      patch((draft) => {
        draft.activeId = id;
      }),
  }))
);

function TabsExample() {
  const tabs = useTabsHub((s) => s.tabs);
  const activeId = useTabsHub((s) => s.activeId);
  const setActiveId = useTabsHub((s) => s.setActiveId);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Controlled Tabs</CardTitle>
          <Badge variant="help" pill size="sm" className="font-mono">
            draftKit()
          </Badge>
        </div>
        <CardDescription>
          kalki-ui Segmented Tabs controlled directly by a reactive hub.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs
          active={activeId}
          onTabChange={setActiveId}
          size="sm"
          aria-label="Controlled tabs demo"
        >
          {tabs.map((tab) => (
            <Tab key={tab.id} label={tab.title} value={tab.id}>
              <div className="rounded-lg border p-4 text-sm opacity-85">
                {tab.content}
              </div>
            </Tab>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

export default TabsExample;
