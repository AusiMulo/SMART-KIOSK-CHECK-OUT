import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  GraduationCap,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  WalletCards,
  XCircle,
} from "lucide-react";

import { useLocalStorageState } from "@/hooks/use-local-storage";
import { PACKAGES, formatUgx, processCheckout, type CheckoutResult } from "@/lib/kiosk-logic";

type CheckoutState = {
  selection: string;
  verified: boolean;
  wallet: string;
  result: CheckoutResult | null;
  receiptId: string | null;
};

const INITIAL_STATE: CheckoutState = {
  selection: "2",
  verified: true,
  wallet: "20000",
  result: null,
  receiptId: null,
};

export function KioskCheckout() {
  const [state, setState, , resetState] = useLocalStorageState<CheckoutState>(
    "smart-kiosk.checkout.v1",
    INITIAL_STATE,
  );

  const selectedPackage = PACKAGES.find((item) => String(item.id) === state.selection);
  const previewDiscount =
    selectedPackage && state.verified && selectedPackage.price >= 10_000
      ? selectedPackage.price * 0.12
      : 0;
  const previewPayable = selectedPackage ? selectedPackage.price - previewDiscount : 0;
  const sessionEnded = state.result?.kind === "invalid";

  const update = (patch: Partial<CheckoutState>) => {
    setState((current) => ({ ...current, ...patch, result: null, receiptId: null }));
  };

  const handleCheckout = () => {
    const result = processCheckout({
      selection: state.selection,
      verifiedStudent: state.verified,
      walletBalance: state.wallet,
    });
    setState((current) => ({
      ...current,
      result,
      receiptId: result.kind === "success" ? `SK-${Date.now().toString().slice(-8)}` : null,
    }));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.85fr)]">
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-7">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Question 5d
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight">USSD checkout</h2>
          </div>
          <span className="rounded-full border border-border bg-muted px-3 py-1 font-mono text-xs text-muted-foreground">
            *123*5#
          </span>
        </div>

        <div className="p-5 sm:p-7">
          <div className="rounded-xl bg-terminal p-4 text-terminal-foreground shadow-inner sm:p-5">
            <div className="mb-4 flex items-center gap-2 font-mono text-xs text-terminal-muted">
              <span className="size-2 rounded-full bg-terminal-accent" />
              SMART CANTEEN / SELECT A PACKAGE
            </div>
            <div className="space-y-2">
              {PACKAGES.map((item) => {
                const selected = state.selection === String(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={sessionEnded}
                    aria-pressed={selected}
                    onClick={() => update({ selection: String(item.id) })}
                    className={`group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors sm:px-4 ${
                      selected
                        ? "border-terminal-accent bg-terminal-selection"
                        : "border-terminal-line hover:border-terminal-muted"
                    }`}
                  >
                    <span
                      className={`grid size-8 place-items-center rounded-md font-mono text-sm font-bold ${
                        selected
                          ? "bg-terminal-accent text-terminal"
                          : "bg-terminal-line text-terminal-foreground"
                      }`}
                    >
                      {item.id}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{item.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-terminal-muted">
                        {item.detail}
                      </span>
                    </span>
                    <span className="text-right font-mono text-xs font-semibold sm:text-sm">
                      {formatUgx(item.price)}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-center">
              <label htmlFor="ussd-selection" className="font-mono text-xs text-terminal-muted">
                Enter option (any other value exits)
              </label>
              <input
                id="ussd-selection"
                value={state.selection}
                disabled={sessionEnded}
                onChange={(event) => update({ selection: event.target.value })}
                inputMode="numeric"
                autoComplete="off"
                className="h-11 rounded-lg border border-terminal-line bg-terminal-selection px-3 font-mono text-sm text-terminal-foreground outline-hidden placeholder:text-terminal-muted focus:border-terminal-accent focus:ring-2 focus:ring-terminal-accent/25 disabled:opacity-50"
                placeholder="1, 2 or 3"
              />
            </div>
          </div>

          <fieldset disabled={sessionEnded} className="mt-6 space-y-5 disabled:opacity-60">
            <label
              htmlFor="verified-student"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-muted/50 p-4"
            >
              <input
                id="verified-student"
                type="checkbox"
                checked={state.verified}
                onChange={(event) => update({ verified: event.target.checked })}
                className="mt-0.5 size-5 shrink-0 accent-primary"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <GraduationCap className="size-4 text-primary" /> Verified Student
                </span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  Unlocks 12% off Voice Combo and Fiber Top-Up only.
                </span>
              </span>
              <ShieldCheck
                className={state.verified ? "size-5 text-success" : "size-5 text-muted-foreground"}
              />
            </label>

            <div>
              <label htmlFor="wallet-balance" className="text-sm font-semibold">
                Wallet Balance (UGX)
              </label>
              <div className="relative mt-2">
                <WalletCards className="pointer-events-none absolute left-3 top-3.5 size-5 text-muted-foreground" />
                <input
                  id="wallet-balance"
                  type="number"
                  min="0"
                  step="1"
                  value={state.wallet}
                  onChange={(event) => update({ wallet: event.target.value })}
                  className="h-12 w-full rounded-lg border border-input bg-background pl-11 pr-4 font-mono text-base font-semibold outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/15"
                  placeholder="e.g. 20000"
                />
              </div>
            </div>
          </fieldset>

          {sessionEnded ? (
            <button
              type="button"
              onClick={resetState}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <RotateCcw className="size-4" /> Restart session
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Process Checkout <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      </section>

      <aside className="space-y-6">
        <section
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          data-testid="checkout-summary"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Order summary</h2>
            <ReceiptText className="size-5 text-muted-foreground" />
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Package</dt>
              <dd className="text-right font-semibold">
                {selectedPackage?.name ?? "Not selected"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Base price</dt>
              <dd className="font-mono font-semibold">
                {selectedPackage ? formatUgx(selectedPackage.price) : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Student discount</dt>
              <dd className="font-mono font-semibold text-success">
                − {formatUgx(previewDiscount)}
              </dd>
            </div>
            <div className="border-t border-dashed border-border pt-4">
              <div className="flex items-end justify-between gap-4">
                <dt className="font-semibold">Amount payable</dt>
                <dd className="font-mono text-xl font-bold">{formatUgx(previewPayable)}</dd>
              </div>
            </div>
          </dl>
          <div className="mt-5 rounded-lg bg-muted p-3 font-mono text-[11px] leading-5 text-muted-foreground">
            <span className="text-foreground">if</span> (verifiedStudent) {"{"}
            <br />
            &nbsp;&nbsp;<span className="text-foreground">if</span> (basePrice &gt;= 10000) {"{"}
            <br />
            &nbsp;&nbsp;&nbsp;&nbsp;discount = basePrice * 0.12;
            <br />
            &nbsp;&nbsp;{"}"}
            <br />
            {"}"}
          </div>
        </section>

        <TransactionOutcome result={state.result} receiptId={state.receiptId} />
      </aside>
    </div>
  );
}

function TransactionOutcome({
  result,
  receiptId,
}: {
  result: CheckoutResult | null;
  receiptId: string | null;
}) {
  if (!result) {
    return (
      <section
        className="rounded-2xl border border-dashed border-border bg-muted/35 p-6 text-center"
        aria-live="polite"
      >
        <div className="mx-auto grid size-11 place-items-center rounded-full bg-muted">
          <ReceiptText className="size-5 text-muted-foreground" />
        </div>
        <h2 className="mt-3 text-sm font-bold">Ready for checkout</h2>
        <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
          Your receipt or exact funding shortfall will appear here.
        </p>
      </section>
    );
  }

  if (result.kind === "invalid" || result.kind === "invalid-wallet") {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5"
      >
        <XCircle className="size-6 text-destructive" />
        <h2 className="mt-3 font-bold text-destructive">
          {result.kind === "invalid" ? "Invalid choice" : "Check wallet balance"}
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{result.message}</p>
      </section>
    );
  }

  if (result.kind === "insufficient") {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-warning/40 bg-warning/10 p-5"
        data-testid="insufficient-funds"
      >
        <AlertTriangle className="size-6 text-warning" />
        <h2 className="mt-3 font-bold">Insufficient funds</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          No money was deducted from your wallet.
        </p>
        <div className="mt-4 rounded-lg bg-card p-4">
          <span className="text-xs text-muted-foreground">Exact shortfall</span>
          <p className="mt-1 font-mono text-2xl font-bold text-warning">
            {formatUgx(result.shortfall)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            You need {formatUgx(result.payable)} for {result.packageName}.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="overflow-hidden rounded-2xl border border-success/30 bg-success/5"
      data-testid="checkout-receipt"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 border-b border-success/20 p-5">
        <CheckCircle2 className="size-6 shrink-0 text-success" />
        <div>
          <h2 className="font-bold text-success">Payment approved</h2>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">Receipt {receiptId}</p>
        </div>
      </div>
      <dl className="space-y-3 p-5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Package</dt>
          <dd className="font-semibold">{result.packageName}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Discount applied</dt>
          <dd className="font-mono font-semibold">{formatUgx(result.discount)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Amount deducted</dt>
          <dd className="font-mono font-semibold">{formatUgx(result.payable)}</dd>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-dashed border-success/25 pt-4">
          <dt className="flex items-center gap-1.5 font-semibold">
            <Check className="size-4 text-success" /> Remaining balance
          </dt>
          <dd className="font-mono text-lg font-bold text-success">
            {formatUgx(result.remainingBalance)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
