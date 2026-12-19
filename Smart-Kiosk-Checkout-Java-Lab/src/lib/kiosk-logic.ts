export const PACKAGES = [
  { id: 1, name: "Data Bundle", price: 5_000, detail: "Everyday campus data" },
  { id: 2, name: "Voice Combo", price: 10_000, detail: "Calls, SMS and data" },
  { id: 3, name: "Fiber Top-Up", price: 25_000, detail: "Campus fiber credit" },
] as const;

export type CheckoutResult =
  | { kind: "invalid"; message: string }
  | { kind: "invalid-wallet"; message: string }
  | {
      kind: "success";
      packageName: string;
      basePrice: number;
      discount: number;
      payable: number;
      remainingBalance: number;
    }
  | {
      kind: "insufficient";
      packageName: string;
      basePrice: number;
      discount: number;
      payable: number;
      shortfall: number;
    };

export function processCheckout(input: {
  selection: string;
  verifiedStudent: boolean;
  walletBalance: string;
}): CheckoutResult {
  const selectedPackage = PACKAGES.find((item) => String(item.id) === input.selection.trim());

  if (!selectedPackage) {
    return { kind: "invalid", message: "Invalid choice. Session ended." };
  }

  if (input.walletBalance.trim() === "") {
    return { kind: "invalid-wallet", message: "Enter your wallet balance to continue." };
  }

  const walletBalance = Number(input.walletBalance);
  if (!Number.isFinite(walletBalance) || walletBalance < 0) {
    return { kind: "invalid-wallet", message: "Wallet balance must be zero or more." };
  }

  const basePrice = selectedPackage.price;
  const discount = input.verifiedStudent && basePrice >= 10_000 ? basePrice * 0.12 : 0;
  const payable = basePrice - discount;

  if (walletBalance >= payable) {
    return {
      kind: "success",
      packageName: selectedPackage.name,
      basePrice,
      discount,
      payable,
      remainingBalance: walletBalance - payable,
    };
  }

  return {
    kind: "insufficient",
    packageName: selectedPackage.name,
    basePrice,
    discount,
    payable,
    shortfall: payable - walletBalance,
  };
}

export function formatUgx(amount: number) {
  return `UGX ${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export const TRACE_VARIABLES = ["a", "b", "c", "res1", "res2", "status"] as const;
export type TraceVariable = (typeof TRACE_VARIABLES)[number];

export type TraceStep = {
  title: string;
  code: string;
  explanation: string;
  values: Record<TraceVariable, string>;
};

export const TRACE_STEPS: TraceStep[] = [
  {
    title: "Initial values",
    code: "int a = 12, b = 5, c = 2;",
    explanation:
      "Start with the three given integers. The result variables have not been assigned yet.",
    values: { a: "12", b: "5", c: "2", res1: "—", res2: "—", status: "—" },
  },
  {
    title: "Evaluate res1",
    code: "res1 = a / b + a % b * c;",
    explanation:
      "Integer division gives 12 / 5 = 2. Multiplication happens before addition: 2 + (2 × 2) = 6.",
    values: { a: "12", b: "5", c: "2", res1: "6", res2: "—", status: "—" },
  },
  {
    title: "Evaluate res2",
    code: "res2 = ++a - b-- + (c *= 3);",
    explanation: "++a uses 13. b-- uses 5, then b becomes 4. c becomes 6, so 13 − 5 + 6 = 14.",
    values: { a: "13", b: "4", c: "6", res1: "6", res2: "14", status: "—" },
  },
  {
    title: "Evaluate status",
    code: 'status = (res1 > 10 && b == 4) ? "APPROVED" : "HOLD";',
    explanation:
      "res1 is 6, so res1 > 10 is false. The && short-circuits and the ternary selects HOLD.",
    values: { a: "13", b: "4", c: "6", res1: "6", res2: "14", status: '"HOLD"' },
  },
];

export function buggyGrade(score: number) {
  if (score >= 50) return "Pass";
  if (score >= 80) return "Distinction";
  return "Fail";
}

export function fixedGrade(score: number) {
  if (score >= 80) return "Distinction";
  if (score >= 50) return "Pass";
  return "Fail";
}

export function evaluatePromo(input: { score: number; tier: string | null; balance: number }) {
  const buggyPromo =
    input.tier === null
      ? "NullPointerException"
      : input.tier === "GOLD" && input.balance >= 5_000
        ? "VIP Discount Unlocked"
        : "No VIP Discount";
  const fixedPromo =
    input.tier !== null && input.tier.toLowerCase() === "gold" && input.balance >= 5_000
      ? "VIP Discount Unlocked"
      : "No VIP Discount";

  return {
    buggy: { grade: buggyGrade(input.score), promo: buggyPromo },
    fixed: { grade: fixedGrade(input.score), promo: fixedPromo },
  };
}
