import { singerSides } from "../lyrics/genius";
import { type Line, type SyncedLyrics } from "../lyrics/model";
import { isShouted, scoreLoudness, type LoudScores, type LoudSegment } from "../timing/loudness";
import { el, reducedMotion, type Renderer } from "./types";

/** A break this long before a line gets the count-in dots. */
const COUNT_IN_MS = 3500;
/** How long before its first word a line shows in its slot. */
const LEAD_MS = 6000;
/** How long a finished line stays lit before its slot moves on. */
const HOLD_MS = 450;

/**
 * Which two lines are on screen at `positionMs`, karaoke-machine style: two slots, top and bottom.
 * Line k (counting only lines with words) lives in slot k % 2, so while one line is sung the next
 * is already waiting in the other slot, and a slot only changes once its line is done.
 */
export function slotLines(lines: Array<{ startMs: number; endMs: number }>, positionMs: number): [number, number] {
  const slots: [number, number] = [-1, -1];
  for (let k = 0; k < lines.length; k++) {
    const l = lines[k]!;
    if (l.startMs - LEAD_MS > positionMs) break;
    const slot = k % 2;
    // The slot shows line k once the line before it in that slot (k - 2) is finished.
    const before = lines[k - 2];
    if (before && positionMs < before.endMs + HOLD_MS) continue;
    slots[slot] = k;
  }
  // A line long finished is cleared, so a long break leaves the screen empty.
  for (const slot of [0, 1] as const) {
    const k = slots[slot];
    if (k >= 0 && positionMs > lines[k]!.endMs + LEAD_MS) slots[slot] = -1;
  }
  return slots;
}

/** How far through `w` the wipe is at `positionMs`, 0 to 1. */
export function wipe(w: { startMs: number; endMs: number }, positionMs: number): number {
  if (positionMs <= w.startMs) return 0;
  if (positionMs >= w.endMs) return 1;
  return (positionMs - w.startMs) / Math.max(1, w.endMs - w.startMs);
}

interface Shown {
  /** Index into the renderer's line list (only lines with words). */
  k: number;
  node: HTMLElement;
  words: Array<{ node: HTMLElement; startMs: number; endMs: number; p: number }>;
  dots: HTMLElement | null;
}

/**
 * Karaoke: the classic machine. Two lines on screen in a bold rounded face with a dark outline; the
 * colour wipes across each word as it is sung, and the next line is already waiting in the other
 * slot. Count-in dots run down before a line that follows a break. A duet's two singers wipe in
 * blue and pink; shouted lines come up bigger.
 */
export class KaraokeRenderer implements Renderer {
  private readonly wrap: HTMLElement;
  private readonly slots: [HTMLElement, HTMLElement];
  private lines: Line[] = [];
  private segments: LoudSegment[] = [];
  private loud: LoudScores = { score: [], rank: [] };
  private voices: ReturnType<typeof singerSides> = null;
  /** Lines with words, and where each sits in the full list. */
  private sung: Array<Line & { at: number }> = [];
  private shown: [Shown | null, Shown | null] = [null, null];

  constructor(root: HTMLElement) {
    this.wrap = el("div", "bl-kara", root);
    el("div", "bl-kara-shade", this.wrap);
    const stack = el("div", "bl-kara-stack", this.wrap);
    this.slots = [el("div", "bl-kara-slot bl-kara-top", stack), el("div", "bl-kara-slot bl-kara-bottom", stack)];
  }

  setLyrics(lyrics: SyncedLyrics): void {
    this.lines = lyrics.lines;
    this.sung = this.lines.map((l, at) => ({ ...l, at })).filter((l) => l.text.trim());
    this.loud = scoreLoudness(this.lines, this.segments);
    this.voices = null;
    this.clear();
  }

  setLoudness(segments: LoudSegment[]): void {
    this.segments = segments;
    this.loud = scoreLoudness(this.lines, segments);
  }

  setSingers(singers: Array<string[] | null> | null): void {
    this.voices = singers && singers.length === this.lines.length ? singerSides(singers) : null;
    this.clear();
  }

  private clear(): void {
    for (const s of this.slots) s.replaceChildren();
    this.shown = [null, null];
  }

  private cssNumber(name: string, fallback: number): number {
    const v = Number.parseFloat(getComputedStyle(this.wrap).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  }

  private build(k: number, slot: 0 | 1): Shown {
    const line = this.sung[k]!;
    const loud = isShouted(this.loud, line.at, this.cssNumber("--bl-chat-shout", 0.5));
    const side = this.voices?.side[line.at];
    const node = el("div", `bl-kara-line${loud ? " bl-kara-loud" : ""}${side === 0 ? " bl-kara-a" : side === 1 ? " bl-kara-b" : ""}`);
    const before = this.sung[k - 1];
    let dots: HTMLElement | null = null;
    if (!before || line.startMs - before.endMs >= COUNT_IN_MS) {
      dots = el("span", "bl-kara-dots", node);
      for (let i = 0; i < 4; i++) el("i", "", dots);
    }
    const text = el("span", "bl-kara-text", node);
    const src = line.words.length ? line.words : [{ text: line.text, startMs: line.startMs, endMs: line.endMs }];
    const words = src.map((w, i) => {
      const word = el("span", "bl-kara-w", text);
      word.textContent = w.text;
      word.dataset.t = w.text;
      if (i < src.length - 1) text.append(" ");
      // A word's wipe runs until the next word starts, so held notes keep filling.
      const endMs = Math.max(w.startMs + 120, Math.min(src[i + 1]?.startMs ?? line.endMs, Math.max(w.endMs, w.startMs + 200)));
      return { node: word, startMs: w.startMs, endMs, p: -1 };
    });
    this.slots[slot].append(node);
    return { k, node, words, dots };
  }

  private leave(shown: Shown): void {
    const node = shown.node;
    if (reducedMotion()) {
      node.remove();
      return;
    }
    node.classList.add("bl-kara-out");
    setTimeout(() => node.remove(), 450);
  }

  update(positionMs: number): void {
    if (!this.sung.length) return;
    const want = slotLines(this.sung, positionMs);
    for (const slot of [0, 1] as const) {
      const k = want[slot];
      const cur = this.shown[slot];
      if ((cur?.k ?? -1) === k) continue;
      if (cur) this.leave(cur);
      this.shown[slot] = k >= 0 ? this.build(k, slot) : null;
    }
    for (const shown of this.shown) {
      if (!shown) continue;
      for (const w of shown.words) {
        const p = Math.round(wipe(w, positionMs) * 1000) / 1000;
        if (p === w.p) continue;
        w.p = p;
        w.node.style.setProperty("--p", `${(p * 100).toFixed(1)}%`);
      }
      const line = this.sung[shown.k]!;
      shown.node.classList.toggle("bl-kara-now", positionMs >= line.startMs - 250 && positionMs < line.endMs + HOLD_MS);
      if (shown.dots) {
        // Four dots, one going out each second before the first word.
        const left = Math.ceil((line.startMs - positionMs) / 1000);
        const n = positionMs >= line.startMs ? 0 : Math.max(0, Math.min(4, left));
        const want = String(n);
        if (shown.dots.dataset.n !== want) shown.dots.dataset.n = want;
      }
    }
  }

  destroy(): void {
    this.wrap.remove();
  }
}
