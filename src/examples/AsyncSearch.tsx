import { useEffect } from "react";
import { buildHub } from "kalki-ui-store";
import { AlertCircle, Search } from "lucide-react";
import { Alert, AlertBody, AlertFooter, AlertHeader } from "kalki-ui/alert";
import { Badge } from "kalki-ui/badge";
import { Button } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "kalki-ui/empty";
import { Spinner } from "kalki-ui/spinner";

interface DirectoryMember {
  id: number;
  name: string;
  role: string;
  variant: "primary" | "info" | "help" | "success" | "warning";
}

const SAMPLE_DIRECTORY: DirectoryMember[] = [
  { id: 1, name: "Aarav Patel", role: "Frontend Engineer", variant: "primary" },
  { id: 2, name: "Maya Lin", role: "Design Systems Lead", variant: "help" },
  { id: 3, name: "Noah Rivera", role: "Staff TypeScript Dev", variant: "info" },
  { id: 4, name: "Priya Nair", role: "Platform Architect", variant: "success" },
  { id: 5, name: "Lucas Meyer", role: "Product Engineer", variant: "warning" },
  { id: 6, name: "Sofia Alvarez", role: "UX Engineer", variant: "help" },
];

let latestReqId = 0;

interface SearchHub {
  query: string;
  results: DirectoryMember[];
  status: "idle" | "loading" | "error";
  error: string | null;
  setQuery: (query: string) => void;
  runSearch: (term: string, forceError?: boolean) => Promise<void>;
}

const useSearchHub = buildHub<SearchHub>((patch) => ({
  query: "",
  results: SAMPLE_DIRECTORY,
  status: "idle",
  error: null,
  setQuery: (query) => patch({ query }),
  runSearch: async (term, forceError = false) => {
    const reqId = ++latestReqId;
    patch({ status: "loading", error: null });

    await new Promise((resolve) => window.setTimeout(resolve, 350));
    if (reqId !== latestReqId) return;

    if (forceError || term.toLowerCase().includes("fail")) {
      patch({
        status: "error",
        error: "Directory service temporarily unavailable. Try another query.",
        results: [],
      });
      return;
    }

    const q = term.trim().toLowerCase();
    const filtered = q
      ? SAMPLE_DIRECTORY.filter(
          (m) =>
            m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)
        )
      : SAMPLE_DIRECTORY;

    patch({ status: "idle", results: filtered, error: null });
  },
}));

function AsyncSearch() {
  const query = useSearchHub((s) => s.query);
  const results = useSearchHub((s) => s.results);
  const status = useSearchHub((s) => s.status);
  const error = useSearchHub((s) => s.error);
  const setQuery = useSearchHub((s) => s.setQuery);
  const runSearch = useSearchHub((s) => s.runSearch);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void runSearch(query);
    }, 220);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Search className="h-4 w-4 text-blue-500" />
            Async Directory Search
          </CardTitle>
          <Badge variant="primary" pill size="sm" className="font-mono">
            buildHub() + async
          </Badge>
        </div>
        <CardDescription>
          Debounced search with stale-response cancellation. Type{" "}
          <Code variant="danger">fail</Code> to test error recovery.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <input
            className="k-input flex-1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or role..."
            aria-label="Search team directory"
          />
          <Button
            variant="danger"
            size="sm"
            onClick={() => void runSearch(query, true)}
            className="shrink-0"
          >
            Simulate Error
          </Button>
        </div>

        {status === "loading" && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm opacity-75">
            <Spinner />
            <span>Searching directory...</span>
          </div>
        )}

        {status === "error" && (
          <Alert variant="danger">
            <AlertHeader className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <span>Search failed</span>
            </AlertHeader>
            <AlertBody>{error}</AlertBody>
            <AlertFooter>
              <Button
                variant="outline"
                size="xs"
                onClick={() => {
                  setQuery("");
                  void runSearch("");
                }}
              >
                Retry
              </Button>
            </AlertFooter>
          </Alert>
        )}

        {status === "idle" && results.length === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <Search className="h-6 w-6 text-sky-500" />
              </EmptyMedia>
              <EmptyTitle>No matches</EmptyTitle>
              <EmptyDescription>Try a different name or role.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {status === "idle" && results.length > 0 && (
          <ul className="space-y-2">
            {results.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
              >
                <span className="text-sm font-medium">{member.name}</span>
                <Badge variant={member.variant} pill size="sm">
                  {member.role}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default AsyncSearch;
