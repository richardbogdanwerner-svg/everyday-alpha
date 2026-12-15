import { describe, expect, it } from "vitest";
import {
  calculateDiscount,
  computeStatistics,
  convertUnit,
  evaluateExpression,
  parseNumberList,
  percentChange,
  percentOf,
  savingsProjection,
  splitBill,
  whatPercent,
} from "@/modules/calculators/logic";

describe("percentages", () => {
  it("computes a percentage of a value", () => {
    expect(percentOf(200, 15)).toBe(30);
  });

  it("computes what percent one value is of another", () => {
    expect(whatPercent(25, 200)).toBe(12.5);
  });

  it("computes percent change", () => {
    expect(percentChange(100, 150)).toBe(50);
    expect(percentChange(100, 50)).toBe(-50);
  });
});

describe("unit conversion", () => {
  it("converts kilometres to metres", () => {
    expect(convertUnit("length", "km", "m", 1)).toBe(1000);
  });

  it("converts Celsius to Fahrenheit", () => {
    expect(convertUnit("temperature", "c", "f", 100)).toBeCloseTo(212, 5);
  });

  it("rejects unknown units", () => {
    expect(() => convertUnit("length", "km", "parsec", 1)).toThrow();
  });
});

describe("expression parser", () => {
  it("respects operator precedence", () => {
    expect(evaluateExpression("2 + 3 * 4")).toBe(14);
    expect(evaluateExpression("2^10")).toBe(1024);
  });

  it("supports functions and constants", () => {
    expect(evaluateExpression("sqrt(9)")).toBe(3);
    expect(evaluateExpression("sin(30)", { angleMode: "deg" })).toBeCloseTo(0.5, 10);
  });

  it("rejects invalid expressions", () => {
    expect(() => evaluateExpression("2 +")).toThrow();
    expect(() => evaluateExpression("alert(1)")).toThrow();
  });
});

describe("statistics", () => {
  it("computes mean, median, mode and spread", () => {
    const stats = computeStatistics([2, 4, 4, 6]);
    expect(stats.count).toBe(4);
    expect(stats.mean).toBe(4);
    expect(stats.median).toBe(4);
    expect(stats.mode).toEqual([4]);
    expect(stats.range).toBe(4);
    expect(stats.sampleStdDev).toBeCloseTo(1.63299, 4);
  });

  it("parses lists and rejects bad values", () => {
    expect(parseNumberList("1, 2\n3;4")).toEqual([1, 2, 3, 4]);
    expect(() => parseNumberList("1 abc")).toThrow();
  });
});

describe("finance helpers", () => {
  it("calculates discount plus tax", () => {
    const result = calculateDiscount(100, 20, 10);
    expect(result.discountAmount).toBe(20);
    expect(result.priceAfterDiscount).toBe(80);
    expect(result.taxAmount).toBe(8);
    expect(result.finalPrice).toBe(88);
  });

  it("splits a bill with tip", () => {
    const result = splitBill(100, 4, 10, 0);
    expect(result.grandTotal).toBe(110);
    expect(result.perPerson).toBe(27.5);
  });

  it("projects savings with monthly deposits", () => {
    const result = savingsProjection(1000, 100, 0, 1);
    expect(result.months).toBe(12);
    expect(result.totalContributions).toBe(2200);
    expect(result.finalBalance).toBe(2200);
    expect(result.totalInterest).toBe(0);
  });

  it("rejects impossible inputs", () => {
    expect(() => calculateDiscount(-5, 10)).toThrow();
    expect(() => splitBill(100, 0)).toThrow();
    expect(() => savingsProjection(0, 0, 5, 100)).toThrow();
  });
});
