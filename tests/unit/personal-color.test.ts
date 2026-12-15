import { describe, expect, it } from "vitest";
import {
  generatePassword,
  passwordStrength,
  pickRandom,
  randomIntegers,
} from "@/modules/personal-tools/logic";
import { contrastRatio, generatePalette, hexToRgb, rgbToHex } from "@/modules/image-tools/color";

describe("password generator", () => {
  it("returns a non-empty password with mixed characters", () => {
    const password = generatePassword();
    expect(password.length).toBeGreaterThanOrEqual(8);
    expect(/[a-z]/.test(password)).toBe(true);
  });

  it("rates weak and strong passwords differently", () => {
    expect(passwordStrength("password").score).toBeLessThan(passwordStrength("v7#Qz!8mR$2wLp9x").score);
    expect(passwordStrength("abc").suggestions.length).toBeGreaterThan(0);
  });
});

describe("random helpers", () => {
  it("generates unique integers inside the range", () => {
    const values = randomIntegers(5, 1, 5, true);
    expect(values.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });

  it("rejects impossible unique requests", () => {
    expect(() => randomIntegers(6, 1, 5, true)).toThrow();
  });

  it("picks only from the given options", () => {
    const options = ["a", "b", "c"] as const;
    for (let i = 0; i < 20; i++) expect(options).toContain(pickRandom(options));
    expect(() => pickRandom([])).toThrow();
  });
});

describe("color helpers", () => {
  it("converts hex to rgb and back", () => {
    expect(hexToRgb("#ff0000")).toEqual({ r: 255, g: 0, b: 0 });
    expect(rgbToHex({ r: 0, g: 128, b: 255 })).toBe("#0080ff");
  });

  it("computes the black/white contrast ratio", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
  });

  it("generates palettes of the expected size", () => {
    expect(generatePalette("#8b5cf6", "shades")).toHaveLength(5);
    expect(generatePalette("#8b5cf6", "complementary").length).toBeGreaterThan(0);
  });

  it("rejects invalid colors", () => {
    expect(() => hexToRgb("not-a-color")).toThrow();
  });
});
