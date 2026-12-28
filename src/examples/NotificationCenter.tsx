import { useEffect, useState } from "react";
import { buildHub, draftKit, memoLens, watchLensKit } from "kalki-ui-store";
import { Bell, CheckCheck, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Notice {
  id: number;
  title: string;
  read: boolean;
}

interface InboxHub {
  items: Notice[];
  filter: "all" | "unread";
  pushNotice: () => void;
  markRead: (id: number) => void;
  markAllRead: () => void;
  dismiss: (id: number) => void;
  setFilter: (filter: "all" | "unread") => void;
}

const SAMPLE_EVENTS = [
  "Deployment completed on production",
  "New team member joined Workspace",
  "Billing invoice generated",
  "API token expires in 7 days",
];
let eventCursor = 0;

const useInboxHub = buildHub<InboxHub>()(
  watchLensKit(
    draftKit((patch) => ({
      items: [
        { id: 1, title: "Welcome to kalki-ui-store", read: false },
        { id: 2, title: "Theme synced with OS preference", read: true },
      ],
      filter: "all",
      pushNotice: () =>
        patch((draft) => {
          const title = SAMPLE_EVENTS[eventCursor % SAMPLE_EVENTS.length];
          eventCursor += 1;
          draft.items.unshift({ id: Date.now(), title, read: false });
        }),
      markRead: (id) =>
        patch((draft) => {
          const item = draft.items.find((n) => n.id === id);
          if (item) item.read = true;
        }),
      markAllRead: () =>
        patch((draft) => {
          draft.items.forEach((n) => {
            n.read = true;
          });
        }),
      dismiss: (id) =>
        patch((draft) => {
          draft.items = draft.items.filter((n) => n.id !== id);
        }),
      setFilter: (filter) => patch({ filter }),
    }))
  )
);

const unreadLens = memoLens(
  (s: InboxHub) => s.items,
  (items) => items.filter((n) => !n.read).length
);

function NotificationCenter() {
  const items = useInboxHub((s) => s.items);
  const filter = useInboxHub((s) => s.filter);
  const unread = useInboxHub(unreadLens);
  const pushNotice = useInboxHub((s) => s.pushNotice);
  const markRead = useInboxHub((s) => s.markRead);
  const markAllRead = useInboxHub((s) => s.markAllRead);
  const dismiss = useInboxHub((s) => s.dismiss);
  const setFilter = useInboxHub((s) => s.setFilter);
  const [lastEvent, setLastEvent] = useState("Watcher ready");

  // Subscribe strictly to unread count transitions outside render cycles
  useEffect(() => {
    return useInboxHub.watch(
      unreadLens,
      (next, prev) => {
        setLastEvent(`Unread changed: ${prev} -> ${next}`);
      }
    );
  }, []);

  const visible = filter === "unread" ? items.filter((n) => !n.read) : items;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notification Inbox
            {unread > 0 && (
              <Badge variant="default" className="font-mono text-xs">
                {unread}
              </Badge>
            )}
          </CardTitle>
          <Badge variant="outline" className="font-mono">
            watchLensKit()
          </Badge>
        </div>
        <CardDescription>
          Live <code className="font-mono text-xs">hub.watch(unreadLens, ...)</code>{" "}
          fires only when the derived unread count changes — not on filter
          switches.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Tabs
            value={filter}
            onValueChange={(v) => setFilter(v as "all" | "unread")}
          >
            <TabsList className="h-8">
              <TabsTrigger value="all" className="text-xs px-2.5">
                All ({items.length})
              </TabsTrigger>
              <TabsTrigger value="unread" className="text-xs px-2.5">
                Unread ({unread})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="outline" onClick={pushNotice} className="h-8 gap-1 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Push
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={markAllRead}
              disabled={unread === 0}
              className="h-8 gap-1 text-xs"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Read all
            </Button>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="py-3 text-center text-sm text-muted-foreground">
            All caught up!
          </p>
        ) : (
          <ul className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {visible.map((notice) => (
              <li
                key={notice.id}
                className="flex items-center justify-between gap-2 rounded-md border px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => markRead(notice.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <Badge
                    variant={notice.read ? "outline" : "default"}
                    className="h-2 w-2 rounded-full p-0 shrink-0"
                    aria-label={notice.read ? "Read" : "Unread"}
                  />
                  <span
                    className={
                      notice.read
                        ? "truncate text-sm text-muted-foreground"
                        : "truncate text-sm font-medium"
                    }
                  >
                    {notice.title}
                  </span>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => dismiss(notice.id)}
                  aria-label={`Dismiss ${notice.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="text-xs font-mono text-muted-foreground border-t pt-3">
        Watcher log: {lastEvent}
      </CardFooter>
    </Card>
  );
}

export default NotificationCenter;
