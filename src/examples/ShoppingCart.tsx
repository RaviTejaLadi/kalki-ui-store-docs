import { buildHub, draftKit, memoLens } from "kalki-ui-store";
import { Minus, Plus, ShoppingCart as CartIcon, Trash2 } from "lucide-react";
import { Badge } from "kalki-ui/badge";
import { Button, ButtonIcon } from "kalki-ui/button";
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <CartIcon className="h-4 w-4 text-sky-500" />
            Shopping Cart
          </CardTitle>
          <Badge variant="info" pill size="sm" className="font-mono">
            memoLens()
          </Badge>
        </div>
        <CardDescription>
          Derived total is cached with <Code variant="info">memoLens()</Code> and
          recomputes only when <Code variant="secondary">items</Code> changes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <CartIcon className="h-6 w-6 text-sky-500" />
              </EmptyMedia>
              <EmptyTitle>Your cart is empty</EmptyTitle>
              <EmptyDescription>Reload to restore sample items.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="space-y-2.5">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="font-mono text-xs opacity-65">
                    ${item.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => dropQty(item.id)}
                    aria-label={`Decrease ${item.name}`}
                  >
                    <ButtonIcon>
                      <Minus className="h-3.5 w-3.5" />
                    </ButtonIcon>
                  </Button>
                  <span className="w-6 text-center font-mono text-sm tabular-nums">
                    {item.quantity}
                  </span>
                  <Button
                    variant="primary"
                    size="xs"
                    onClick={() => bumpQty(item.id)}
                    aria-label={`Increase ${item.name}`}
                  >
                    <ButtonIcon>
                      <Plus className="h-3.5 w-3.5" />
                    </ButtonIcon>
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <ButtonIcon>
                      <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                    </ButtonIcon>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t pt-4">
        <span className="text-sm opacity-75">Derived Total</span>
        <Badge variant="success" size="lg" pill className="font-mono tabular-nums">
          ${total.toFixed(2)}
        </Badge>
      </CardFooter>
    </Card>
  );
}

export default ShoppingCart;
