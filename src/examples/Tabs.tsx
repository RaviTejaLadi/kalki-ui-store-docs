import { buildHub, draftKit } from "kalki-ui-store";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs as ShadcnTabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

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
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Controlled Tabs</CardTitle>
          <Badge variant="outline" className="font-mono">
            draftKit()
          </Badge>
        </div>
        <CardDescription>
          shadcn/ui Tabs controlled directly by a reactive hub.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ShadcnTabs value={activeId} onValueChange={setActiveId}>
          <TabsList className="grid w-full grid-cols-3">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {tab.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent
              key={tab.id}
              value={tab.id}
              className="rounded-md border bg-muted/30 p-4 text-sm text-muted-foreground"
            >
              {tab.content}
            </TabsContent>
          ))}
        </ShadcnTabs>
      </CardContent>
    </Card>
  );
}

export default TabsExample;
