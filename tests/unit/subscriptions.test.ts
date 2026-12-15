import { describe, expect, it } from "vitest";
import {
  canUseTool,
  creditsForTokens,
  getEffectivePlan,
  getPlanLimits,
  hasFeature,
  isUnlimited,
  withinLimit,
} from "@/lib/subscriptions/entitlements";

describe("effective plan", () => {
  it("grants a paid plan only when the subscription is entitled", () => {
    expect(getEffectivePlan({ plan: "pro", status: "active" })).toBe("pro");
    expect(getEffectivePlan({ plan: "pro", status: "trialing" })).toBe("pro");
    expect(getEffectivePlan({ plan: "pro", status: "past_due" })).toBe("free");
    expect(getEffectivePlan({ plan: "business", status: "canceled" })).toBe("free");
  });

  it("downgrades when the paid period has ended", () => {
    expect(
      getEffectivePlan({ plan: "pro", status: "active", currentPeriodEnd: new Date(Date.now() - 86_400_000) }),
    ).toBe("free");
  });

  it("never trusts an unknown plan value", () => {
    expect(getEffectivePlan({ plan: "platinum" as never, status: "active" })).toBe("free");
    expect(getEffectivePlan(null)).toBe("free");
  });
});

describe("limits and features", () => {
  it("treats negative limits as unlimited", () => {
    expect(isUnlimited(-1)).toBe(true);
    expect(withinLimit(1_000_000, -1)).toBe(true);
    expect(withinLimit(0, 0)).toBe(false);
    expect(withinLimit(4, 5)).toBe(true);
  });

  it("gates tools by minimum plan rank", () => {
    expect(canUseTool("free", "free")).toBe(true);
    expect(canUseTool("pro", "business")).toBe(false);
    expect(canUseTool("business", "pro")).toBe(true);
  });

  it("exposes plan features consistently", () => {
    expect(getPlanLimits("pro").aiCreditsPerMonth).toBe(500);
    expect(hasFeature("business", "apiAccess")).toBe(true);
    expect(hasFeature("pro", "apiAccess")).toBe(false);
    expect(hasFeature("pro", "workflows")).toBe(true);
  });
});

describe("credit cost", () => {
  it("charges at least one credit and rounds up per 1,000 tokens", () => {
    expect(creditsForTokens(0)).toBe(1);
    expect(creditsForTokens(1)).toBe(1);
    expect(creditsForTokens(1_001)).toBe(2);
    expect(creditsForTokens(2_000)).toBe(2);
    expect(creditsForTokens(Number.NaN)).toBe(1);
  });
});
