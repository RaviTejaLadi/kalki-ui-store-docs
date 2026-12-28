import { buildHub, draftKit, jsonAdapter, saveKit } from "kalki-ui-store";
import { CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Label } from "@/components/ui/label";

interface CheckoutHub {
  step: 1 | 2 | 3;
  name: string;
  email: string;
  address: string;
  errors: Record<string, string>;
  submitted: boolean;
  setField: (field: "name" | "email" | "address", value: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  submit: () => void;
  reset: () => void;
}

const useCheckoutHub = buildHub<CheckoutHub>()(
  saveKit(
    draftKit((patch, _read, hub) => ({
      step: 1,
      name: "",
      email: "",
      address: "",
      errors: {},
      submitted: false,
      setField: (field, value) =>
        patch((draft) => {
          draft[field] = value;
          delete draft.errors[field];
        }),
      nextStep: () =>
        patch((draft) => {
          if (draft.step === 1) {
            if (!draft.name.trim()) draft.errors.name = "Name is required";
            if (!draft.email.includes("@")) {
              draft.errors.email = "Enter a valid email";
            }
            if (Object.keys(draft.errors).length === 0) draft.step = 2;
          } else if (draft.step === 2) {
            if (!draft.address.trim()) {
              draft.errors.address = "Shipping address is required";
            } else {
              draft.step = 3;
            }
          }
        }),
      prevStep: () =>
        patch((draft) => {
          if (draft.step > 1) {
            draft.step = (draft.step - 1) as 1 | 2 | 3;
          }
        }),
      submit: () =>
        patch((draft) => {
          draft.submitted = true;
        }),
      reset: () => {
        patch(hub.baseline(), true);
        void hub.storage.wipe();
      },
    })),
    {
      key: "kalki-docs-checkout-wizard",
      driver: jsonAdapter(() => localStorage),
      pick: (s) => ({
        step: s.step,
        name: s.name,
        email: s.email,
        address: s.address,
      }),
    }
  )
);

function MultiStepCheckout() {
  const step = useCheckoutHub((s) => s.step);
  const name = useCheckoutHub((s) => s.name);
  const email = useCheckoutHub((s) => s.email);
  const address = useCheckoutHub((s) => s.address);
  const errors = useCheckoutHub((s) => s.errors);
  const submitted = useCheckoutHub((s) => s.submitted);
  const setField = useCheckoutHub((s) => s.setField);
  const nextStep = useCheckoutHub((s) => s.nextStep);
  const prevStep = useCheckoutHub((s) => s.prevStep);
  const submit = useCheckoutHub((s) => s.submit);
  const reset = useCheckoutHub((s) => s.reset);

  if (submitted) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Checkout Wizard</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertTitle>Order placed for {name}</AlertTitle>
            <AlertDescription>
              Confirmation sent to {email}. Saved draft was cleared via{" "}
              <code className="font-mono text-xs">hub.storage.wipe()</code>.
            </AlertDescription>
          </Alert>
          <Button variant="outline" onClick={reset} className="w-full">
            Start New Order
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Checkout Wizard</CardTitle>
          <Badge variant="outline" className="font-mono">
            saveKit() + draftKit()
          </Badge>
        </div>
        <CardDescription>
          Step {step} of 3 — draft fields persist across page refreshes and
          cleared errors are deleted cleanly.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((n) => (
            <Badge
              key={n}
              variant={step === n ? "default" : step > n ? "secondary" : "outline"}
              className="flex-1 justify-center py-1"
            >
              {n === 1 ? "1. Contact" : n === 2 ? "2. Shipping" : "3. Review"}
            </Badge>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="co-name">Full name</Label>
              <Input
                id="co-name"
                value={name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="Ada Lovelace"
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-email">Email</Label>
              <Input
                id="co-email"
                type="email"
                value={email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="ada@example.com"
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email}</p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-1.5">
            <Label htmlFor="co-address">Shipping address</Label>
            <Input
              id="co-address"
              value={address}
              onChange={(e) => setField("address", e.target.value)}
              placeholder="123 Analytical Engine Way"
            />
            {errors.address && (
              <p className="text-xs text-destructive">{errors.address}</p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-2 rounded-md border bg-muted/30 p-3 text-sm">
            <p>
              <span className="text-muted-foreground">Name:</span> {name}
            </p>
            <p>
              <span className="text-muted-foreground">Email:</span> {email}
            </p>
            <p>
              <span className="text-muted-foreground">Address:</span> {address}
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between gap-2 border-t pt-3">
        <Button variant="outline" onClick={prevStep} disabled={step === 1}>
          Back
        </Button>
        {step < 3 ? (
          <Button onClick={nextStep}>Continue</Button>
        ) : (
          <Button onClick={submit}>Place Order</Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default MultiStepCheckout;
