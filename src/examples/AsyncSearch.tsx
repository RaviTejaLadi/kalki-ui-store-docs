import { useEffect } from "react";
import { buildHub } from "kalki-ui-store";
import { AlertCircle, Loader2, Search } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface DirectoryMember {
  id: number;
  name: string;
  role: string;
}

const SAMPLE_DIRECTORY: DirectoryMember[] = [
  { id: 1, name: "Aarav Patel", role: "Frontend Engineer" },
  { id: 2, name: "Maya Lin", role: "Design Systems Lead" },
  { id: 3, name: "Noah Rivera", role: "Staff TypeScript Dev" },
  { id: 4, name: "Priya Nair", role: "Platform Architect" },
  { id: 5, name: "Lucas Meyer", role: "Product Engineer" },
  { id: 6, name: "Sofia Alvarez", role: "UX Engineer" },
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

    // Drop stale responses if a newer query has started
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
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Async Directory Search
          </CardTitle>
          <Badge variant="secondary" className="font-mono">
            buildHub() + async
          </Badge>
        </div>
        <CardDescription>
          Debounced search with stale-response cancellation. Type{" "}
          <code className="font-mono text-xs">fail</code> to test error recovery.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or role..."
            aria-label="Search team directory"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => void runSearch(query, true)}
            className="shrink-0"
          >
            Simulate Error
          </Button>
        </div>

        {status === "loading" && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Searching directory...
          </div>
        )}

        {status === "error" && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Search failed</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery("");
                  void runSearch("");
                }}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {status === "idle" && results.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No matching members found.
          </p>
        )}

        {status === "idle" && results.length > 0 && (
          <ul className="space-y-2">
            {results.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <span className="text-sm font-medium">{member.name}</span>
                <Badge variant="outline" className="text-xs">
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
