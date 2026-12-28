import { buildHub, memoLens } from "kalki-ui-store";
import { ArrowUpDown, MousePointerClick } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Product {
  id: number;
  name: string;
  category: "Hardware" | "Software";
  price: number;
}

interface InventoryHub {
  products: Product[];
  query: string;
  category: "All" | "Hardware" | "Software";
  sortAsc: boolean;
  unrelatedClicks: number;
  setQuery: (query: string) => void;
  setCategory: (category: "All" | "Hardware" | "Software") => void;
  toggleSort: () => void;
  bumpUnrelated: () => void;
}

const useInventoryHub = buildHub<InventoryHub>((patch) => ({
  products: [
    { id: 1, name: "4K Monitor", category: "Hardware", price: 499 },
    { id: 2, name: "Design Suite", category: "Software", price: 199 },
    { id: 3, name: "Ergonomic Mouse", category: "Hardware", price: 79 },
    { id: 4, name: "CI Runner Plan", category: "Software", price: 49 },
  ],
  query: "",
  category: "All",
  sortAsc: true,
  unrelatedClicks: 0,
  setQuery: (query) => patch({ query }),
  setCategory: (category) => patch({ category }),
  toggleSort: () => patch((now) => ({ sortAsc: !now.sortAsc })),
  bumpUnrelated: () =>
    patch((now) => ({ unrelatedClicks: now.unrelatedClicks + 1 })),
}));

const filteredProductsLens = memoLens(
  [
    (s: InventoryHub) => s.products,
    (s) => s.query,
    (s) => s.category,
    (s) => s.sortAsc,
  ],
  (products, query, category, sortAsc) => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => (category === "All" ? true : p.category === category))
      .filter((p) => (q ? p.name.toLowerCase().includes(q) : true))
      .slice()
      .sort((a, b) => (sortAsc ? a.price - b.price : b.price - a.price));
  }
);

function DataTableFilter() {
  const query = useInventoryHub((s) => s.query);
  const category = useInventoryHub((s) => s.category);
  const sortAsc = useInventoryHub((s) => s.sortAsc);
  const unrelatedClicks = useInventoryHub((s) => s.unrelatedClicks);
  const rows = useInventoryHub(filteredProductsLens);
  const setQuery = useInventoryHub((s) => s.setQuery);
  const setCategory = useInventoryHub((s) => s.setCategory);
  const toggleSort = useInventoryHub((s) => s.toggleSort);
  const bumpUnrelated = useInventoryHub((s) => s.bumpUnrelated);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Filtered Data Table</CardTitle>
          <Badge variant="secondary" className="font-mono">
            memoLens() × 4 inputs
          </Badge>
        </div>
        <CardDescription>
          Click the unrelated counter below — watch{" "}
          <code className="font-mono text-xs">memoLens.runs()</code> stay frozen
          because filter/sort inputs did not change.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter products..."
            className="flex-1 min-w-[140px]"
            aria-label="Filter products"
          />
          <Button variant="outline" size="sm" onClick={toggleSort} className="gap-1.5">
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sortAsc ? "Low → High" : "High → Low"}
          </Button>
        </div>

        <Tabs
          value={category}
          onValueChange={(v) =>
            setCategory(v as "All" | "Hardware" | "Software")
          }
        >
          <TabsList className="h-8">
            <TabsTrigger value="All" className="text-xs px-2.5">All</TabsTrigger>
            <TabsTrigger value="Hardware" className="text-xs px-2.5">Hardware</TabsTrigger>
            <TabsTrigger value="Software" className="text-xs px-2.5">Software</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    No matching products
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[11px]">
                        {p.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">${p.price}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <Button
          variant="outline"
          size="sm"
          onClick={bumpUnrelated}
          className="h-8 gap-1.5 text-xs"
        >
          <MousePointerClick className="h-3.5 w-3.5" />
          Unrelated click ({unrelatedClicks})
        </Button>
        <Badge variant="secondary" className="font-mono text-xs">
          memoLens.runs(): {filteredProductsLens.runs()}
        </Badge>
      </CardFooter>
    </Card>
  );
}

export default DataTableFilter;
