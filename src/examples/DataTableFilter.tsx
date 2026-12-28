import { buildHub, memoLens } from "kalki-ui-store";
import { ArrowUpDown, MousePointerClick } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "kalki-ui/table";
import { Tab, Tabs } from "kalki-ui/tabs";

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

  const tableContent = (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell isHeader>Product</TableCell>
            <TableCell isHeader>Category</TableCell>
            <TableCell isHeader className="text-right">Price</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="text-center opacity-60">
                No matching products
              </TableCell>
            </TableRow>
          ) : (
            rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>
                  <Badge
                    variant={p.category === "Hardware" ? "info" : "help"}
                    pill
                    size="sm"
                  >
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
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Filtered Data Table</CardTitle>
          <Badge variant="info" pill size="sm" className="font-mono">
            memoLens() × 4 inputs
          </Badge>
        </div>
        <CardDescription>
          Click the unrelated counter — watch{" "}
          <Code variant="info">memoLens.runs()</Code> stay frozen.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            className="k-input min-w-[140px] flex-1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter products..."
            aria-label="Filter products"
          />
          <Button variant="info" size="sm" rounded onClick={toggleSort}>
            <ButtonIcon>
              <ArrowUpDown className="h-3.5 w-3.5" />
            </ButtonIcon>
            <ButtonText>{sortAsc ? "Low → High" : "High → Low"}</ButtonText>
          </Button>
        </div>

        <Tabs
          active={category}
          onTabChange={(v) =>
            setCategory(v as "All" | "Hardware" | "Software")
          }
          size="sm"
          aria-label="Product category"
        >
          <Tab label="All" value="All">{tableContent}</Tab>
          <Tab label="Hardware" value="Hardware">{tableContent}</Tab>
          <Tab label="Software" value="Software">{tableContent}</Tab>
        </Tabs>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <Button variant="outline" size="xs" rounded onClick={bumpUnrelated}>
          <ButtonIcon>
            <MousePointerClick className="h-3.5 w-3.5" />
          </ButtonIcon>
          <ButtonText>Unrelated click ({unrelatedClicks})</ButtonText>
        </Button>
        <Badge variant="success" pill size="sm" className="font-mono">
          memoLens.runs(): {filteredProductsLens.runs()}
        </Badge>
      </CardFooter>
    </Card>
  );
}

export default DataTableFilter;
