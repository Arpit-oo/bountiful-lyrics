import { describe, expect, it } from "vitest";
import { sanitizeSettings } from "../src/settings";
import { resolveBackground } from "../src/stage";
import { blockWidth, fitFontSize } from "../src/styles/brat";

describe("brat", () => {
  it("finds the biggest size that still fits", () => {
    expect(fitFontSize(10, 200, (s) => s <= 73)).toBe(73);
    expect(fitFontSize(10, 200, () => false)).toBe(10);
    expect(fitFontSize(10, 200, () => true)).toBeGreaterThanOrEqual(199);
  });

  it("keeps a squarish column that fits wide and tall windows", () => {
    expect(blockWidth({ w: 1280, h: 720 })).toBe(684);
    expect(blockWidth({ w: 430, h: 780 })).toBe(310);
  });

  it("paints its own flat background by default", () => {
    expect(resolveBackground({ background: "auto", style: "brat" }, false)).toBe("black");
  });

  it("sanitizes its settings", () => {
    const s = sanitizeSettings({ bratTheme: "neon", bratFuzz: 4, bratMirror: "yes" });
    expect(s.bratTheme).toBe("lime");
    expect(s.bratFuzz).toBe(1);
    expect(s.bratMirror).toBe(false);
  });
});
