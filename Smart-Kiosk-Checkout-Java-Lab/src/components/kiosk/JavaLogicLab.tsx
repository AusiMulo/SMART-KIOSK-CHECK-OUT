import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Bug,
  CheckCircle2,
  FastForward,
  FlaskConical,
  Play,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import { useLocalStorageState } from "@/hooks/use-local-storage";
import { TRACE_STEPS, TRACE_VARIABLES, evaluatePromo, formatUgx } from "@/lib/kiosk-logic";

type PromoResult = ReturnType<typeof evaluatePromo>;
type LabState = {
  traceStep: number;
  score: string;
  tier: string;
  nullTier: boolean;
  balance: string;
  promoResult: PromoResult | null;
  promoError: string | null;
};

const INITIAL_STATE: LabState = {
  traceStep: 0,
  score: "90",
  tier: "gold",
  nullTier: false,
  balance: "6000",
  promoResult: null,
  promoError: null,
};

export function JavaLogicLab() {
  const [state, setState] = useLocalStorageState<LabState>("smart-kiosk.lab.v1", INITIAL_STATE);
  const safeStep = Math.max(0, Math.min(state.traceStep, TRACE_STEPS.length - 1));
  const currentStep = TRACE_STEPS[safeStep]!;

  const updatePromo = (patch: Partial<LabState>) => {
    setState((current) => ({ ...current, ...patch, promoResult: null, promoError: null }));
  };

  const runPromoCheck = () => {
    if (
      state.score.trim() === "" ||
      state.balance.trim() === "" ||
      !Number.isFinite(Number(state.score)) ||
      !Number.isFinite(Number(state.balance))
    ) {
      setState((current) => ({
        ...current,
        promoResult: null,
        promoError: "Enter a numeric score and balance.",
      }));
      return;
    }

    const promoResult = evaluatePromo({
      score: Number(state.score),
      tier: state.nullTier ? null : state.tier,
      balance: Number(state.balance),
    });
    setState((current) => ({ ...current, promoResult, promoError: null }));
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Question 5b
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight">Step-by-step hand trace</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Follow every assignment, side effect and branch.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setState((current) => ({ ...current, traceStep: TRACE_STEPS.length - 1 }))
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold hover:bg-muted"
          >
            <FastForward className="size-4" /> Run full trace
          </button>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
          <div className="p-5 sm:p-7">
            <ol className="grid grid-cols-4 gap-2" aria-label="Trace progress">
              {TRACE_STEPS.map((step, index) => (
                <li key={step.title}>
                  <button
                    type="button"
                    aria-label={`Go to trace step ${index + 1}`}
                    aria-current={safeStep === index ? "step" : undefined}
                    onClick={() => setState((current) => ({ ...current, traceStep: index }))}
                    className={`h-1.5 w-full rounded-full transition-colors ${
                      index <= safeStep ? "bg-primary" : "bg-muted"
                    }`}
                  />
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary font-mono text-sm font-bold text-primary-foreground">
                {safeStep + 1}
              </span>
              <div>
                <p className="text-xs text-muted-foreground">
                  Step {safeStep + 1} of {TRACE_STEPS.length}
                </p>
                <h3 className="font-bold">{currentStep.title}</h3>
              </div>
            </div>

            <pre className="mt-5 overflow-x-auto rounded-xl bg-terminal p-5 font-mono text-sm leading-7 text-terminal-foreground">
              <code>{currentStep.code}</code>
            </pre>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              {currentStep.explanation}
            </p>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={safeStep === 0}
                onClick={() => setState((current) => ({ ...current, traceStep: safeStep - 1 }))}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="size-4" /> Previous
              </button>
              {safeStep === TRACE_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setState((current) => ({ ...current, traceStep: 0 }))}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold hover:bg-muted"
                >
                  <RotateCcw className="size-4" /> Restart
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setState((current) => ({ ...current, traceStep: safeStep + 1 }))}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  Next step <ArrowRight className="size-4" />
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-border bg-muted/45 p-5 sm:p-7 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Variable watch</h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Live state
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              {TRACE_VARIABLES.map((variable) => (
                <div key={variable} className="rounded-lg border border-border bg-card p-3">
                  <dt className="font-mono text-xs text-muted-foreground">{variable}</dt>
                  <dd
                    className="mt-1 break-words font-mono text-xl font-bold"
                    data-testid={`trace-${variable}`}
                  >
                    {currentStep.values[variable]}
                  </dd>
                </div>
              ))}
            </dl>
            {safeStep === TRACE_STEPS.length - 1 && (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-success/10 p-3 text-xs leading-5 text-success">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                Final values match the expected hand trace.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-5 sm:px-7">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Question 5c
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight">Promo Check debugger</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Run the same values through the buggy and corrected logic.
          </p>
        </div>

        <div className="p-5 sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="promo-score" className="text-xs font-semibold">
                Score
              </label>
              <input
                id="promo-score"
                type="number"
                value={state.score}
                onChange={(event) => updatePromo({ score: event.target.value })}
                className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/15"
              />
            </div>
            <div>
              <label htmlFor="promo-tier" className="text-xs font-semibold">
                Student tier
              </label>
              <input
                id="promo-tier"
                value={state.tier}
                disabled={state.nullTier}
                onChange={(event) => updatePromo({ tier: event.target.value })}
                autoComplete="off"
                className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/15 disabled:opacity-50"
                placeholder="GOLD or gold"
              />
            </div>
            <div>
              <label htmlFor="promo-balance" className="text-xs font-semibold">
                Balance (UGX)
              </label>
              <input
                id="promo-balance"
                type="number"
                value={state.balance}
                onChange={(event) => updatePromo({ balance: event.target.value })}
                className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/15"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={runPromoCheck}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground hover:opacity-90"
              >
                <Play className="size-4" /> Run Promo Check
              </button>
            </div>
          </div>

          <label
            htmlFor="null-tier"
            className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"
          >
            <input
              id="null-tier"
              type="checkbox"
              checked={state.nullTier}
              onChange={(event) => updatePromo({ nullTier: event.target.checked })}
              className="size-4 accent-primary"
            />
            Simulate a null tier to test null safety
          </label>

          {state.promoError && (
            <p role="alert" className="mt-4 text-sm font-semibold text-destructive">
              {state.promoError}
            </p>
          )}

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <PromoPanel
              variant="buggy"
              result={state.promoResult?.buggy ?? null}
              balance={state.balance}
            />
            <PromoPanel
              variant="fixed"
              result={state.promoResult?.fixed ?? null}
              balance={state.balance}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function PromoPanel({
  variant,
  result,
  balance,
}: {
  variant: "buggy" | "fixed";
  result: PromoResult["buggy"] | null;
  balance: string;
}) {
  const buggy = variant === "buggy";
  const code = buggy
    ? `if (score >= 50) return "Pass";\nelse if (score >= 80) return "Distinction";\n\nif (tier.equals("GOLD")\n    && balance >= 5000) ...`
    : `if (score >= 80) return "Distinction";\nelse if (score >= 50) return "Pass";\n\nif (tier != null && tier.equalsIgnoreCase("GOLD")\n    && balance >= 5000) ...`;

  return (
    <article
      className={`overflow-hidden rounded-xl border ${buggy ? "border-destructive/25" : "border-success/30"}`}
      data-testid={`${variant}-promo-panel`}
    >
      <div
        className={`flex items-center gap-2 border-b px-4 py-3 ${buggy ? "border-destructive/20 bg-destructive/5" : "border-success/20 bg-success/5"}`}
      >
        {buggy ? (
          <Bug className="size-4 text-destructive" />
        ) : (
          <ShieldCheck className="size-4 text-success" />
        )}
        <h3 className="text-sm font-bold">{buggy ? "Buggy logic" : "Fixed logic"}</h3>
      </div>
      <pre className="overflow-x-auto border-b border-border bg-terminal p-4 font-mono text-[11px] leading-5 text-terminal-foreground">
        <code>{code}</code>
      </pre>
      <div className="p-4">
        {result ? (
          <dl className="space-y-3 text-sm" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Grade</dt>
              <dd className={`font-mono font-bold ${buggy ? "text-destructive" : "text-success"}`}>
                {result.grade}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="shrink-0 text-muted-foreground">Promo</dt>
              <dd
                className={`text-right font-mono text-xs font-bold ${buggy ? "text-destructive" : "text-success"}`}
              >
                {result.promo}
              </dd>
            </div>
            <p className="border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
              Balance checked:{" "}
              {balance.trim() === "" || !Number.isFinite(Number(balance))
                ? "—"
                : formatUgx(Number(balance))}
            </p>
          </dl>
        ) : (
          <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
            {buggy ? <AlertOctagon className="size-4" /> : <FlaskConical className="size-4" />}
            Run the tester to compare this output.
          </div>
        )}
      </div>
    </article>
  );
}
