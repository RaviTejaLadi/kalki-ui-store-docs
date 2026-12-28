import { useEffect, useState } from "react";
import { buildHub, draftKit, memoLens, watchLensKit } from "kalki-ui-store";
import { Bell, CheckCheck, Plus, Trash2 } from "lucide-react";
import { Badge } from "kalki-ui/badge";
import { Button, ButtonIcon, ButtonText } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "kalki-ui/empty";
import { Tab, Tabs } from "kalki-ui/tabs";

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

  useEffect(() => {
    return useInboxHub.watch(unreadLens, (next, prev) => {
      setLastEvent(`Unread changed: ${prev} -> ${next}`);
    });
  }, []);

  const visible = filter === "unread" ? items.filter((n) => !n.read) : items;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-violet-500" />
            Notification Inbox
            {unread > 0 && (
              <Badge variant="danger" pill size="sm" className="font-mono">
                {unread}
              </Badge>
            )}
          </CardTitle>
          <Badge variant="success" pill size="sm" className="font-mono">
            watchLensKit()
          </Badge>
        </div>
        <CardDescription>
          Live <Code variant="success">hub.watch(unreadLens, ...)</Code> fires
          only when the derived unread count changes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <Button size="xs" variant="primary" rounded onClick={pushNotice}>
              <ButtonIcon>
                <Plus className="h-3.5 w-3.5" />
              </ButtonIcon>
              <ButtonText>Push</ButtonText>
            </Button>
            <Button
              size="xs"
              variant="success"
              rounded
              onClick={markAllRead}
              disabled={unread === 0}
            >
              <ButtonIcon>
                <CheckCheck className="h-3.5 w-3.5" />
              </ButtonIcon>
              <ButtonText>Read all</ButtonText>
            </Button>
          </div>
        </div>

        <Tabs
          active={filter}
          onTabChange={(v) => setFilter(v as "all" | "unread")}
          size="sm"
          aria-label="Filter notifications"
        >
          <Tab label={`All (${items.length})`} value="all">
            {visible.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia>
                    <Bell className="h-5 w-5 text-emerald-500" />
                  </EmptyMedia>
                  <EmptyTitle>All caught up!</EmptyTitle>
                  <EmptyDescription>No notifications left.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="max-h-48 space-y-2 overflow-y-auto pt-1 pr-1">
                {visible.map((notice) => (
                  <li
                    key={notice.id}
                    className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => markRead(notice.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          notice.read ? "bg-slate-300 dark:bg-slate-600" : "bg-blue-500"
                        }`}
                        aria-label={notice.read ? "Read" : "Unread"}
                      />
                      <span
                        className={
                          notice.read
                            ? "truncate text-sm opacity-55"
                            : "truncate text-sm font-medium"
                        }
                      >
                        {notice.title}
                      </span>
                    </button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => dismiss(notice.id)}
                      aria-label={`Dismiss ${notice.title}`}
                    >
                      <ButtonIcon>
                        <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                      </ButtonIcon>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Tab>
          <Tab label={`Unread (${unread})`} value="unread">
            {visible.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia>
                    <CheckCheck className="h-5 w-5 text-emerald-500" />
                  </EmptyMedia>
                  <EmptyTitle>Zero unread</EmptyTitle>
                  <EmptyDescription>Everything has been read.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="max-h-48 space-y-2 overflow-y-auto pt-1 pr-1">
                {visible.map((notice) => (
                  <li
                    key={notice.id}
                    className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => markRead(notice.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />
                      <span className="truncate text-sm font-medium">
                        {notice.title}
                      </span>
                    </button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => dismiss(notice.id)}
                      aria-label={`Dismiss ${notice.title}`}
                    >
                      <ButtonIcon>
                        <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                      </ButtonIcon>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Tab>
        </Tabs>
      </CardContent>
      <CardFooter className="border-t pt-3 font-mono text-xs opacity-75">
        Watcher log: {lastEvent}
      </CardFooter>
    </Card>
  );
}

export default NotificationCenter;
