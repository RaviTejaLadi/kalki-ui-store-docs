import { buildHub, draftKit, jsonAdapter, saveKit } from "kalki-ui-store";
import { CheckCircle2 } from "lucide-react";
import { Alert, AlertBody, AlertFooter, AlertHeader } from "kalki-ui/alert";
import { Badge } from "kalki-ui/badge";
import { Button } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";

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
        <CardContent>
          <Alert variant="success">
            <AlertHeader className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>Order placed for {name}</span>
            </AlertHeader>
            <AlertBody>
              Confirmation sent to {email}. Saved draft was cleared via{" "}
              <Code variant="success">hub.storage.wipe()</Code>.
            </AlertBody>
            <AlertFooter>
              <Button variant="primary" size="sm" rounded onClick={reset}>
                Start New Order
              </Button>
            </AlertFooter>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Checkout Wizard</CardTitle>
          <Badge variant="warning" pill size="sm" className="font-mono">
            saveKit() + draftKit()
          </Badge>
        </div>
        <CardDescription>
          Step {step} of 3 — draft fields persist across refreshes and cleared
          errors are deleted cleanly.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((n) => (
            <Badge
              key={n}
              variant={step === n ? "primary" : step > n ? "success" : "secondary"}
              pill
              size="sm"
              className="flex-1 justify-center"
            >
              {n === 1 ? "1. Contact" : n === 2 ? "2. Shipping" : "3. Review"}
            </Badge>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="co-name" className="text-xs font-medium opacity-80">
                Full name
              </label>
              <input
                id="co-name"
                className="k-input"
                value={name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="Ada Lovelace"
              />
              {errors.name && (
                <p className="text-xs text-rose-500">{errors.name}</p>
              )}
            </div>
            <div className="space-y-1">
              <label htmlFor="co-email" className="text-xs font-medium opacity-80">
                Email
              </label>
              <input
                id="co-email"
                type="email"
                className="k-input"
                value={email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="ada@example.com"
              />
              {errors.email && (
                <p className="text-xs text-rose-500">{errors.email}</p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-1">
            <label htmlFor="co-address" className="text-xs font-medium opacity-80">
              Shipping address
            </label>
            <input
              id="co-address"
              className="k-input"
              value={address}
              onChange={(e) => setField("address", e.target.value)}
              placeholder="123 Analytical Engine Way"
            />
            {errors.address && (
              <p className="text-xs text-rose-500">{errors.address}</p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-2 rounded-lg border p-3 text-sm">
            <p><span className="opacity-65">Name:</span> {name}</p>
            <p><span className="opacity-65">Email:</span> {email}</p>
            <p><span className="opacity-65">Address:</span> {address}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between gap-2 border-t pt-3">
        <Button variant="outline" size="sm" rounded onClick={prevStep} disabled={step === 1}>
          Back
        </Button>
        {step < 3 ? (
          <Button variant="primary" size="sm" rounded onClick={nextStep}>
            Continue
          </Button>
        ) : (
          <Button variant="success" size="sm" rounded onClick={submit}>
            Place Order
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default MultiStepCheckout;
