import { describe, expect, it } from "vitest";
import { sanitizeSettings } from "../src/settings";
import { resolveBackground } from "../src/stage";
import { blots, pickGlyph, redactions, stampRows, zinePalette } from "../src/styles/zine";

const line = (text: string) => ({ words: text.split(" ").map((t) => ({ text: t })) });

describe("zine", () => {
  it("keeps short lines on one big stamp row", () => {
    expect([1, 2, 3, 5, 6, 11].map(stampRows)).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it("inks out about a third of the sung lines, the same way every time", () => {
    const lines = Array.from({ length: 300 }, (_, i) => line(`word ${i} and more words`));
    const a = redactions(lines, 42);
    expect(a.size).toBeGreaterThan(60);
    expect(a.size).toBeLessThan(150);
    expect(redactions(lines, 42)).toEqual(a);
    for (const word of a.values()) expect(word).toBeLessThan(5);
  });

  it("never inks out a word in very short lines", () => {
    const lines = Array.from({ length: 100 }, () => line("oh no"));
    expect(redactions(lines, 7).size).toBe(0);
  });

  it("puts most toner smears down the right edge", () => {
    const smears = blots(600, 6000, 24, 3);
    expect(smears.length).toBeGreaterThan(5);
    const right = smears.filter((b) => b[0]!.x > 300).length;
    expect(right / smears.length).toBeGreaterThan(0.5);
    for (const b of smears) expect(b.length).toBeGreaterThan(0);
  });

  it("stamps a glyph that matches the words, or a star by default", () => {
    expect(pickGlyph(["I", "LOVE", "YOU"], 1)).toEqual({ glyph: "heart", word: 1, keyword: true });
    expect(pickGlyph(["SET", "IT", "ON", "FIRE"], 1).glyph).toBe("flame");
    expect(pickGlyph(["MIDNIGHT", "CITY"], 1).glyph).toBe("moon");
    expect(pickGlyph(["LET", "IT", "HAPPEN"], 0)).toEqual({ glyph: "star", word: 1, keyword: false });
    expect(pickGlyph(["HELLO"], 0).word).toBe(0);
  });

  it("keeps the classic cream, black and red sheet by default and for grey covers", () => {
    const classic = zinePalette("#2f6bff", "#ff8a3d", "classic");
    expect([classic.paper, classic.stamp, classic.dark]).toEqual(["#ece3cb", "#e3202c", false]);
    expect(zinePalette("#888888", "#777777", "album")).toEqual(classic);
  });

  it("tints the paper from the album and stamps in an ink that stands off it", () => {
    const p = zinePalette("#2f6bff", "#ff8a3d", "album");
    expect(p.dark).toBe(false);
    expect(p.paper).not.toBe("#ece3cb");
    expect(p.stamp).not.toBe(p.paper);
    expect(p.alt).not.toBe(p.stamp);
    // Paper stays light, text stays dark, so the wall is always readable.
    const lum = (h: string) => Number.parseInt(h.slice(1, 3), 16) + Number.parseInt(h.slice(3, 5), 16) + Number.parseInt(h.slice(5, 7), 16);
    expect(lum(p.paper)).toBeGreaterThan(600);
    expect(lum(p.text)).toBeLessThan(220);
  });

  it("prints pale text on dark paper at night, and takes the listener's own colours", () => {
    const night = zinePalette("#2f6bff", "#ff8a3d", "night");
    expect(night.dark).toBe(true);
    expect(night.text).toBe("#e8e0cc");
    const mine = zinePalette("#2f6bff", "#ff8a3d", "custom", { paper: "#101820", text: "#f2aa4c", stamp: "#ff3d9a" });
    expect([mine.paper, mine.text, mine.stamp, mine.dark]).toEqual(["#101820", "#f2aa4c", "#ff3d9a", true]);
  });

  it("is a selectable style that paints its own paper", () => {
    expect(sanitizeSettings({ style: "zine" }).style).toBe("zine");
    expect(resolveBackground({ background: "auto", style: "zine" }, false)).toBe("black");
  });
});
