import { describe, expect, it } from "vitest";

import { TRACE_STEPS, evaluatePromo, fixedGrade, processCheckout } from "@/lib/kiosk-logic";

describe("Smart Kiosk checkout rules", () => {
  it("does not discount the UGX 5,000 Data Bundle for a verified student", () => {
    const result = processCheckout({
      selection: "1",
      verifiedStudent: true,
      walletBalance: "5000",
    });

    expect(result).toMatchObject({
      kind: "success",
      discount: 0,
      payable: 5000,
      remainingBalance: 0,
    });
  });

  it("applies 12% to Voice Combo only when the student is verified", () => {
    const result = processCheckout({
      selection: "2",
      verifiedStudent: true,
      walletBalance: "20000",
    });

    expect(result).toMatchObject({
      kind: "success",
      discount: 1200,
      payable: 8800,
      remainingBalance: 11200,
    });
  });

  it("applies 12% to the Fiber Top-Up for a verified student", () => {
    const result = processCheckout({
      selection: "3",
      verifiedStudent: true,
      walletBalance: "30000",
    });

    expect(result).toMatchObject({
      kind: "success",
      discount: 3000,
      payable: 22000,
      remainingBalance: 8000,
    });
  });

  it("does not discount Voice Combo for an unverified student", () => {
    const result = processCheckout({
      selection: "2",
      verifiedStudent: false,
      walletBalance: "10000",
    });

    expect(result).toMatchObject({ kind: "success", discount: 0, payable: 10000 });
  });

  it("returns the exact shortfall without approving an underfunded checkout", () => {
    const result = processCheckout({
      selection: "2",
      verifiedStudent: true,
      walletBalance: "8000",
    });

    expect(result).toMatchObject({ kind: "insufficient", payable: 8800, shortfall: 800 });
  });

  it("rejects any package selection other than 1, 2 or 3", () => {
    expect(
      processCheckout({ selection: "4", verifiedStudent: true, walletBalance: "20000" }),
    ).toEqual({
      kind: "invalid",
      message: "Invalid choice. Session ended.",
    });
  });
});

describe("Question 5b hand trace", () => {
  it("ends with a=13, b=4, c=6, res1=6, res2=14 and status HOLD", () => {
    expect(TRACE_STEPS.at(-1)?.values).toEqual({
      a: "13",
      b: "4",
      c: "6",
      res1: "6",
      res2: "14",
      status: '"HOLD"',
    });
  });
});

describe("Question 5c fixed promo rules", () => {
  it("gives Distinction at 80 and Pass at 50", () => {
    expect(fixedGrade(80)).toBe("Distinction");
    expect(fixedGrade(50)).toBe("Pass");
    expect(fixedGrade(49)).toBe("Fail");
  });

  it("accepts a case-insensitive GOLD tier with a balance of at least UGX 5,000", () => {
    const result = evaluatePromo({ score: 90, tier: "gold", balance: 6000 });

    expect(result.fixed).toEqual({ grade: "Distinction", promo: "VIP Discount Unlocked" });
    expect(result.buggy).toEqual({ grade: "Pass", promo: "No VIP Discount" });
  });

  it("handles a null tier safely in the fixed logic", () => {
    const result = evaluatePromo({ score: 90, tier: null, balance: 6000 });

    expect(result.fixed.promo).toBe("No VIP Discount");
    expect(result.buggy.promo).toBe("NullPointerException");
  });

  it("does not unlock VIP below the UGX 5,000 balance threshold", () => {
    const result = evaluatePromo({ score: 50, tier: "GOLD", balance: 4999 });

    expect(result.fixed).toEqual({ grade: "Pass", promo: "No VIP Discount" });
  });
});
