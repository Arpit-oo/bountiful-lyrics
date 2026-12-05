import { describe, expect, it } from "vitest";
import { sanitizeSettings, STYLE_IDS } from "../src/settings";
import { resolveBackground } from "../src/stage";
import { slotLines, wipe } from "../src/styles/karaoke";
import { keyTimes } from "../src/styles/typewriter";

describe("typewriter", () => {
  it("strikes every key of a word in order, inside the word", () => {
    const [t] = keyTimes([{ text: "hello", startMs: 1000, endMs: 1500 }]);
    expect(t).toHaveLength(5);
    expect(t![0]).toBe(1000);
    for (let i = 1; i < t!.length; i++) expect(t![i]!).toBeGreaterThan(t![i - 1]!);
    expect(t![4]!).toBeLessThan(1500);
  });

  it("never types slower than a slow typist on a long held word", () => {
    const [t] = keyTimes([{ text: "go", startMs: 0, endMs: 10000 }]);
    expect(t![1]!).toBeLessThanOrEqual(95);
  });
});

describe("karaoke", () => {
  const lines = [
    { startMs: 10000, endMs: 13000 },
    { startMs: 13500, endMs: 16000 },
    { startMs: 16500, endMs: 19000 },
    { startMs: 40000, endMs: 42000 },
  ];

  it("keeps the next line waiting in the other slot", () => {
    expect(slotLines(lines, 11000)).toEqual([0, 1]);
  });

  it("only swaps a slot once its line is done", () => {
    expect(slotLines(lines, 12000)).toEqual([0, 1]);
    expect(slotLines(lines, 14000)).toEqual([2, 1]);
  });

  it("clears both slots in a long break", () => {
    expect(slotLines(lines, 28000)).toEqual([-1, -1]);
    expect(slotLines(lines, 35000)[1]).toBe(3);
  });

  it("wipes a word from 0 to 1 across its time", () => {
    const w = { startMs: 100, endMs: 300 };
    expect(wipe(w, 50)).toBe(0);
    expect(wipe(w, 200)).toBeCloseTo(0.5);
    expect(wipe(w, 400)).toBe(1);
  });

  it("are selectable on the last two keys", () => {
    expect(STYLE_IDS.slice(-2)).toEqual(["typewriter", "karaoke"]);
    expect(sanitizeSettings({ style: "karaoke" }).style).toBe("karaoke");
    expect(resolveBackground({ background: "auto", style: "typewriter" }, false)).toBe("black");
    expect(resolveBackground({ background: "auto", style: "karaoke" }, false)).toBe("cinematic");
  });
});
