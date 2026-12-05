import { singerSides } from "../lyrics/genius";
import { findStarted, type Line, type SyncedLyrics } from "../lyrics/model";
import { isShouted, scoreLoudness, type LoudScores, type LoudSegment } from "../timing/loudness";
import { hash, el, reducedMotion, rng, type Renderer } from "./types";

/** Fastest and slowest a key is struck, in ms per character. */
const KEY_MIN_MS = 28;
const KEY_MAX_MS = 95;
/** Typed lines kept on the sheet; older ones have long since scrolled off the top. */
const KEEP = 14;

/**
 * When each character of `words` is struck: a word is typed from its start at an even pace that
 * fits inside the word (never slower than a slow typist, never faster than a quick one).
 */
export function keyTimes(words: Array<{ text: string; startMs: number; endMs: number }>): number[][] {
  return words.map((w) => {
    const n = Math.max(1, [...w.text].length);
    const room = Math.max(0, w.endMs - w.startMs) * 0.85;
    const step = Math.min(KEY_MAX_MS, Math.max(KEY_MIN_MS, room / n));
    return [...w.text].map((_, i) => w.startMs + i * step);
  });
}

interface Typed {
  index: number;
  node: HTMLElement;
  /** Every character span with the time its key is struck, in typing order. */
  keys: Array<{ node: HTMLElement; at: number }>;
  struck: number;
}

/**
 * Typewriter: each line is typed onto a sheet of paper, key by key in time with the words, with
 * uneven ink and a little wobble on every letter. The carriage drifts left as a line is typed and
 * returns at the end of it, and the paper feeds up a line. Shouted lines (and a duet's second
 * singer) are struck through the red half of the ribbon.
 */
export class TypewriterRenderer implements Renderer {
  private readonly wrap: HTMLElement;
  private readonly carriage: HTMLElement;
  private readonly paper: HTMLElement;
  private readonly sheet: HTMLElement;
  private readonly caret: HTMLElement;
  private lines: Line[] = [];
  private segments: LoudSegment[] = [];
  private loud: LoudScores = { score: [], rank: [] };
  private voices: ReturnType<typeof singerSides> = null;
  private typed: Typed[] = [];
  private current: Typed | null = null;
  private fitted = "";
  private feed = 0;
  private shift = 0;

  constructor(root: HTMLElement) {
    this.wrap = el("div", "bl-tw", root);
    this.carriage = el("div", "bl-tw-carriage", this.wrap);
    this.paper = el("div", "bl-tw-paper", this.carriage);
    this.sheet = el("div", "bl-tw-sheet", this.paper);
    this.caret = el("span", "bl-tw-caret");
    el("div", "bl-tw-platen", this.wrap);
    el("div", "bl-tw-grain", this.wrap);
  }

  setLyrics(lyrics: SyncedLyrics): void {
    this.lines = lyrics.lines;
    this.loud = scoreLoudness(this.lines, this.segments);
    this.voices = null;
    this.reset();
  }

  setLoudness(segments: LoudSegment[]): void {
    this.segments = segments;
    this.loud = scoreLoudness(this.lines, segments);
  }

  setSingers(singers: Array<string[] | null> | null): void {
    this.voices = singers && singers.length === this.lines.length ? singerSides(singers) : null;
  }

  private reset(): void {
    this.sheet.replaceChildren();
    this.typed = [];
    this.current = null;
    this.feed = 0;
    this.shift = 0;
    this.place(false);
  }

  private cssNumber(name: string, fallback: number): number {
    const v = Number.parseFloat(getComputedStyle(this.wrap).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  }

  /** Moves the paper so the line being typed sits on the platen, and the carriage with the caret. */
  private place(animate: boolean): void {
    this.paper.classList.toggle("bl-tw-still", !animate || reducedMotion());
    this.carriage.classList.toggle("bl-tw-still", !animate || reducedMotion());
    this.paper.style.transform = `translateY(${(-this.feed).toFixed(1)}px)`;
    this.carriage.style.transform = `translateX(${(-this.shift).toFixed(1)}px)`;
  }

  /** Types line `index` onto a fresh row of the sheet and feeds the paper up to it. */
  private insert(index: number): Typed {
    const line = this.lines[index]!;
    const loud = isShouted(this.loud, index, this.cssNumber("--bl-chat-shout", 0.5));
    const red = loud || this.voices?.side[index] === 1;
    const row = el("div", `bl-tw-line${red ? " bl-tw-red" : ""}${loud ? " bl-tw-loud" : ""}`, this.sheet);
    const random = rng(hash(`${index}:${line.text}`));
    const words = line.words.length ? line.words : [{ text: line.text, startMs: line.startMs, endMs: line.endMs }];
    const shown = words.map((w) => ({ ...w, text: loud ? w.text.toUpperCase() : w.text }));
    const times = keyTimes(shown);
    const keys: Typed["keys"] = [];
    shown.forEach((w, wi) => {
      const word = el("span", "bl-tw-word", row);
      [...w.text].forEach((ch, ci) => {
        const key = el("span", "bl-tw-key", word);
        key.textContent = ch;
        // Every slug hits a little differently: ink, height and lean.
        key.style.setProperty("--ink", (0.74 + random() * 0.26).toFixed(2));
        key.style.setProperty("--dy", `${((random() - 0.5) * 0.07).toFixed(3)}em`);
        key.style.setProperty("--rot", `${((random() - 0.5) * 3).toFixed(2)}deg`);
        keys.push({ node: key, at: times[wi]![ci]! });
      });
      if (wi < shown.length - 1) {
        const space = el("span", "bl-tw-key bl-tw-space", row);
        space.textContent = " ";
        keys.push({ node: space, at: times[wi]![times[wi]!.length - 1]! + 1 });
      }
    });
    const typed: Typed = { index, node: row, keys, struck: 0 };
    this.typed.push(typed);
    while (this.typed.length > KEEP) this.typed.shift()!.node.remove();
    return typed;
  }

  /** Paper feed and carriage position for the current state. */
  private aim(): void {
    const t = this.current;
    if (!t) return;
    const platen = this.wrap.clientHeight * 0.56;
    this.feed = this.sheet.offsetTop + t.node.offsetTop + t.node.offsetHeight - platen;
    // The carriage drifts left as the line is typed: the caret stays near the middle.
    const last = t.struck ? t.keys[t.struck - 1]!.node : null;
    const x = last ? last.offsetLeft + last.offsetWidth : 0;
    const column = this.sheet.clientWidth;
    const lineTop = t.node.offsetTop;
    const onFirstRow = last ? last.offsetTop - lineTop < last.offsetHeight * 0.5 : true;
    this.shift = onFirstRow ? Math.max(0, Math.min(column * 0.32, (x - column * 0.35) * 0.55)) : column * 0.1;
  }

  private strike(t: Typed, positionMs: number, animate: boolean): void {
    let n = t.struck;
    while (n < t.keys.length && t.keys[n]!.at <= positionMs) {
      const k = t.keys[n]!.node;
      k.classList.add("bl-tw-on");
      if (!animate) k.classList.add("bl-tw-still");
      n++;
    }
    if (n !== t.struck) {
      t.struck = n;
      const last = t.keys[n - 1]!.node;
      last.after(this.caret);
      if (n > 1) this.carriage.classList.remove("bl-tw-return");
      this.aim();
      this.place(animate);
    }
  }

  update(positionMs: number): void {
    if (!this.lines.length) return;
    const key = `${this.wrap.clientWidth}x${this.wrap.clientHeight}@${this.cssNumber("--bl-scale", 1)}`;
    if (key !== this.fitted) {
      this.fitted = key;
      this.aim();
      this.place(false);
    }
    const index = findStarted(this.lines, positionMs);
    // A seek backwards (or to a spot already passed) retypes the sheet from there.
    if (this.current && index < this.current.index) this.reset();
    if (index >= 0 && index !== this.current?.index) {
      const had = !!this.current;
      const from = this.current ? this.current.index + 1 : Math.max(0, index - 6);
      for (let i = from; i <= index; i++) {
        if (!this.lines[i]!.text.trim()) continue;
        const t = this.insert(i);
        // Lines skipped over appear already typed.
        if (i < index) this.strike(t, Number.POSITIVE_INFINITY, false);
        else this.current = t;
      }
      if (this.current?.index !== index) {
        // The new line is blank (a break): just feed the paper a line.
        this.current = this.insert(index);
      }
      this.caret.remove();
      this.current.node.prepend(this.caret);
      this.aim();
      // Carriage return: a slower slide back than the drift while typing.
      this.carriage.classList.add("bl-tw-return");
      this.place(had);
    }
    if (this.current) this.strike(this.current, positionMs, true);
  }

  destroy(): void {
    this.wrap.remove();
  }
}
