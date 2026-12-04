import { describe, expect, it } from "vitest";
import { sanitizeSettings } from "../src/settings";
import { resolveBackground } from "../src/stage";
import { heroIndex, phrases, quadHitsRect, risoInks } from "../src/styles/riso";

describe("riso", () => {
  it("writes the longest word in script, later words winning ties", () => {
    expect(heroIndex("when every starfall brought you".split(" "))).toBe(2);
    expect(heroIndex(["you", "and", "me"])).toBe(1);
    expect(heroIndex(["hello", "(yeah-yeah-yeah)"])).toBe(0);
    expect(heroIndex(["(ooh)"])).toBe(0);
    expect(heroIndex([])).toBe(-1);
  });

  it("scatters the other words in short phrases, in order, either side of the hero", () => {
    const words = "came a time when every starfall brought you to tears again".split(" ");
    const { above, below } = phrases(words, 5);
    expect(above.flat()).toEqual([0, 1, 2, 3, 4]);
    expect(below.flat()).toEqual([6, 7, 8, 9, 10]);
    expect(above.length + below.length).toBeLessThanOrEqual(7);
    expect([...above, ...below].every((p) => p.length >= 1 && p.length <= 3)).toBe(true);
  });

  it("packs very long lines into at most seven rows", () => {
    const words = Array.from({ length: 30 }, (_, i) => `word${i}`);
    const { above, below } = phrases(words, 15);
    expect(above.length + below.length).toBeLessThanOrEqual(7);
    expect([...above.flat(), 15, ...below.flat()].sort((a, b) => a - b)).toEqual(words.map((_, i) => i));
  });

  it("mixes paper and inks from the album, with a neighbouring second ink", () => {
    const blue = risoInks("#2f6bff", "#ff8a3d", "album");
    expect(blue.light).toBe(false);
    expect(blue.ink).toBe("#7ea6ff");
    expect(blue.pop).not.toBe(blue.ink);
    const red = risoInks("#ff3b30", "#ff8a5c", "album");
    expect(red.ink).toBe("#ff4a33");
    expect(red.paper).not.toBe(risoInks("#2f6bff", "#ff8a3d", "album").paper);
  });

  it("keeps the poster's red on plum, and grey covers fall back to it", () => {
    expect(risoInks("#2f6bff", "#ff8a3d", "plum")).toEqual({ paper: "#2b1734", ink: "#ff4a33", pop: "#ff4fb3", light: false });
    expect(risoInks("#888888", "#777777", "album").ink).toBe("#ff4a33");
  });

  it("uses the listener's own colours, and treats a pale paper as light stock", () => {
    const dark = { paper: "#0d3b2e", ink: "#ffe94a", pop: "#ff4fb3" };
    expect(risoInks("#2f6bff", "#ff8a3d", "custom", dark)).toEqual({ ...dark, light: false });
    expect(risoInks("#2f6bff", "#ff8a3d", "custom", { paper: "#f4efe2", ink: "#1f3fd1", pop: "#ff3d9a" }).light).toBe(true);
    const s = sanitizeSettings({ risoPaper: "custom", risoInkColor: "#123456", risoPaperColor: "nope", risoPhotos: false });
    expect([s.risoPaper, s.risoInkColor, s.risoPaperColor, s.risoPhotos, s.risoStar]).toEqual(["custom", "#123456", "#2b1734", false, true]);
  });

  it("prints strong inks on cream", () => {
    const c = risoInks("#2f6bff", "#ff8a3d", "cream");
    expect(c.light).toBe(true);
    expect(c.paper).toBe("#efe7d4");
    expect(c.ink).toBe("#3255a4");
  });

  it("tells when the tilted big word would touch a small one", () => {
    const flat: Array<[number, number]> = [[0, 0], [100, 0], [100, 20], [0, 20]];
    expect(quadHitsRect(flat, { x: 50, y: 10, w: 10, h: 30 })).toBe(true);
    expect(quadHitsRect(flat, { x: 50, y: 25, w: 10, h: 10 })).toBe(false);
    expect(quadHitsRect(flat, { x: 50, y: 25, w: 10, h: 10 }, 6)).toBe(true);
    // Tilted up to the right: its raised end reaches a word sitting above the right side.
    const t = (8 * Math.PI) / 180;
    const tilted = flat.map(([x, y]): [number, number] => [x * Math.cos(t) + (y - 10) * Math.sin(t), 10 - x * Math.sin(t) + (y - 10) * Math.cos(t)]);
    expect(quadHitsRect(tilted, { x: 80, y: -12, w: 15, h: 6 })).toBe(true);
    expect(quadHitsRect(tilted, { x: 0, y: -12, w: 15, h: 6 })).toBe(false);
  });

  it("is a selectable style that paints its own paper", () => {
    expect(sanitizeSettings({ risoPaper: "cream" }).risoPaper).toBe("cream");
    expect(sanitizeSettings({ risoPaper: "neon" }).risoPaper).toBe("plum");
    expect(sanitizeSettings({}).risoSwitch).toBe("fade");
    expect(sanitizeSettings({ risoSwitch: "mix" }).risoSwitch).toBe("mix");
    expect(sanitizeSettings({ style: "riso" }).style).toBe("riso");
    expect(resolveBackground({ background: "auto", style: "riso" }, false)).toBe("black");
  });
});
