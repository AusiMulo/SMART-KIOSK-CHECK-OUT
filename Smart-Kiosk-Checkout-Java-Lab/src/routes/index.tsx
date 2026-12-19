import { createFileRoute } from "@tanstack/react-router";
import { Braces, Check, RotateCcw, ShoppingBag, Smartphone } from "lucide-react";

import { JavaLogicLab } from "@/components/kiosk/JavaLogicLab";
import { KioskCheckout } from "@/components/kiosk/KioskCheckout";
import { SourceExport } from "@/components/kiosk/SourceExport";
import { useLocalStorageState } from "@/hooks/use-local-storage";

type ActiveView = "checkout" | "lab";
type UiState = { activeView: ActiveView };

const APP_DESCRIPTION =
  "Simulate a campus USSD checkout, trace Java expressions step by step, debug promo logic, and export the complete Java program for Windows.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Kiosk Checkout & Java Logic Lab" },
      { name: "description", content: APP_DESCRIPTION },
      { property: "og:title", content: "Smart Kiosk Checkout & Java Logic Lab" },
      { property: "og:description", content: APP_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [ui, setUi, loaded] = useLocalStorageState<UiState>("smart-kiosk.ui.v1", {
    activeView: "checkout",
  });

  const resetApp = () => {
    if (!window.confirm("Reset checkout, trace and promo inputs to their original values?")) return;
    window.localStorage.removeItem("smart-kiosk.checkout.v1");
    window.localStorage.removeItem("smart-kiosk.lab.v1");
    window.localStorage.removeItem("smart-kiosk.ui.v1");
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
              <ShoppingBag className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight">SMART KIOSK</p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Campus systems · Question 5
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span
                className={`size-1.5 rounded-full ${loaded ? "bg-success" : "bg-muted-foreground"}`}
              />
              {loaded ? "Saved on this device" : "Loading saved work"}
            </span>
            <button
              type="button"
              onClick={resetApp}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold hover:bg-muted"
            >
              <RotateCcw className="size-3.5" /> Reset app
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
              <Braces className="size-3.5" /> Interactive Java study lab
            </div>
            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
              Smart Kiosk Checkout <span className="text-primary">& Java Logic Lab</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Run the campus checkout, inspect every Java operation, and export the same logic to
              your PC.
            </p>
          </div>
          <div className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground lg:flex">
            <Smartphone className="size-4 text-primary" /> Mobile friendly
            <span className="text-border">·</span>
            <Check className="size-4 text-success" /> No sign-in needed
          </div>
        </section>

        <div
          className="mt-8 inline-flex w-full rounded-xl border border-border bg-muted p-1 sm:w-auto"
          role="tablist"
          aria-label="Lab workspace"
        >
          <button
            id="checkout-tab"
            type="button"
            role="tab"
            aria-selected={ui.activeView === "checkout"}
            aria-controls="checkout-panel"
            onClick={() => setUi({ activeView: "checkout" })}
            className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors sm:flex-none ${
              ui.activeView === "checkout"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShoppingBag className="size-4" /> Checkout kiosk
          </button>
          <button
            id="lab-tab"
            type="button"
            role="tab"
            aria-selected={ui.activeView === "lab"}
            aria-controls="lab-panel"
            onClick={() => setUi({ activeView: "lab" })}
            className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors sm:flex-none ${
              ui.activeView === "lab"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Braces className="size-4" /> Java logic lab
          </button>
        </div>

        <div className="mt-6">
          {ui.activeView === "checkout" ? (
            <div id="checkout-panel" role="tabpanel" aria-labelledby="checkout-tab">
              <KioskCheckout />
            </div>
          ) : (
            <div id="lab-panel" role="tabpanel" aria-labelledby="lab-tab">
              <JavaLogicLab />
            </div>
          )}
        </div>

        <SourceExport />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Smart Kiosk Checkout & Java Logic Lab</p>
          <p className="font-mono">Question 5b · 5c · 5d / Browser + JDK</p>
        </div>
      </footer>
    </div>
  );
}
