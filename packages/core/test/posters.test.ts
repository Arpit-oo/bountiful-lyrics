import { describe, expect, it } from "vitest";
import { sanitizeSettings, STYLE_IDS } from "../src/settings";
import { resolveBackground } from "../src/stage";
import { hookLine, lockup } from "../src/styles/riot";

describe("riot", () => {
  it("locks a phrase up like WORDS / ARE / WEAPONS", () => {
    const { parts } = lockup(["words", "are", "weapons"]);
    expect(parts.map((p) => p.text)).toEqual(["W", "ORDS", "ARE", "WEAPONS"]);
    expect(parts.map((p) => p.words)).toEqual([[0], [0], [1], [2]]);
    // The big letter spans both stacked pieces; the last word runs the full width underneath.
    expect(parts[0]!.h).toBeGreaterThan(parts[1]!.h + parts[2]!.h);
    expect(parts[3]!.w).toBe(100);
  });

  it("keeps every word, in order, however long the line", () => {
    const words = "i keep on running back to you every single night".split(" ");
    const { parts } = lockup(words);
    expect([...new Set(parts.flatMap((p) => p.words))]).toEqual(words.map((_, i) => i));
    expect(parts.filter((p) => p.w === 100).length).toBeLessThanOrEqual(3);
  });

  it("copes with one-letter words", () => {
    expect(lockup(["I"]).parts).toHaveLength(1);
    expect(lockup(["I", "know"]).parts.map((p) => p.text)).toEqual(["I", "KNOW"]);
    expect(lockup([]).parts).toEqual([]);
  });

  it("wallpapers the song with the line sung most", () => {
    const lines = ["hello there", "words are weapons", "a quiet verse goes here", "Words are weapons!", "words are weapons"].map((text) => ({ text }));
    expect(hookLine(lines)).toBe("words are weapons");
    expect(hookLine([{ text: "solo" }])).toBe("solo");
  });
});

describe("poster styles", () => {
  it("are selectable, in key order, and paint their own backdrops", () => {
    expect(STYLE_IDS.slice(6, 9)).toEqual(["zine", "riso", "riot"]);
    for (const style of ["zine", "riso", "riot"] as const) {
      expect(sanitizeSettings({ style }).style).toBe(style);
      expect(resolveBackground({ background: "auto", style }, false)).toBe("black");
    }
  });
});
