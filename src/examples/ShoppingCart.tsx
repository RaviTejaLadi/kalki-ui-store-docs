import { buildHub, draftKit, memoLens } from "kalki-ui-store";
import { Minus, Plus, ShoppingCart as CartIcon, Trash2 } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface CartHub {
  items: CartItem[];
  bumpQty: (id: number) => void;
  dropQty: (id: number) => void;
  remove: (id: number) => void;
}

const useCartHub = buildHub<CartHub>()(
  draftKit((patch) => ({
    items: [
      { id: 1, name: "Mechanical Keyboard", price: 89.99, quantity: 1 },
      { id: 2, name: "USB-C Hub", price: 34.99, quantity: 1 },
    ],
    bumpQty: (id) =>
      patch((draft) => {
        const match = draft.items.find((i) => i.id === id);
        if (match) match.quantity += 1;
      }),
    dropQty: (id) =>
      patch((draft) => {
        const match = draft.items.find((i) => i.id === id);
        if (match && match.quantity > 1) match.quantity -= 1;
      }),
    remove: (id) =>
      patch((draft) => {
        draft.items = draft.items.filter((i) => i.id !== id);
      }),
  }))
);

const totalLens = memoLens(
  (s: CartHub) => s.items,
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

function ShoppingCart() {
  const items = useCartHub((s) => s.items);
  const total = useCartHub(totalLens);
  const bumpQty = useCartHub((s) => s.bumpQty);
  const dropQty = useCartHub((s) => s.dropQty);
  const remove = useCartHub((s) => s.remove);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <CartIcon className="h-4 w-4" />
            Shopping Cart
          </CardTitle>
          <Badge variant="outline" className="font-mono">
            memoLens()
          </Badge>
        </div>
        <CardDescription>
          Derived total is cached with{" "}
          <code className="font-mono text-xs">memoLens()</code> and only
          recomputes when <code className="font-mono text-xs">items</code> changes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-3">
            Your cart is empty.
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-md border p-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    ${item.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => dropQty(item.id)}
                    aria-label={`Decrease ${item.name}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </Button>
                  <span className="w-7 text-center font-mono text-sm tabular-nums">
                    {item.quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => bumpQty(item.id)}
                    aria-label={`Increase ${item.name}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <Separator />
      <CardFooter className="flex items-center justify-between pt-4">
        <span className="text-sm text-muted-foreground">Derived Total</span>
        <span className="font-mono text-lg font-semibold tabular-nums">
          ${total.toFixed(2)}
        </span>
      </CardFooter>
    </Card>
  );
}

export default ShoppingCart;
