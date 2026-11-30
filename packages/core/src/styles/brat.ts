import { singerSides } from "../lyrics/genius";
import { findStarted, type Line, type SyncedLyrics } from "../lyrics/model";
import { isShouted, scoreLoudness, type LoudScores, type LoudSegment } from "../timing/loudness";
import { onsets, snapToOnsets } from "../timing/onsets";
import { el, reducedMotion, type Renderer } from "./types";

/** Arial squeezed sideways, the way the lo-fi cover lettering looks. */
export const SQUISH = 0.82;
const LINGER_MS = 1800;
const FADE_MS = 320;

/**
 * Biggest font size (px) at which `fits` still holds, by binary search between `min` and `max`.
 * `fits` must be monotonic: true for small sizes, false past some point.
 */
export function fitFontSize(min: number, max: number, fits: (size: number) => boolean): number {
  let lo = Math.ceil(min);
  let hi = Math.floor(max);
  if (!fits(lo)) return lo;
  // Whole pixels: lo always fits, hi + 1 never does.
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (fits(mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Width of the text block: a squarish column, like the cover, that still fits tall windows. */
export function blockWidth(area: { w: number; h: number }): number {
  return Math.round(Math.min(area.w * 0.72, area.h * 0.95));
}

interface Shown {
  index: number;
  node: HTMLElement;
  words: Array<{ node: HTMLElement; startMs: number }>;
  revealed: number;
}

/**
 * A flat, lime, lo-fi lyric card: lowercase squeezed Arial in a justified block, slightly blurred.
 * Few words come in huge, long lines pack tight. Words fade up as they're sung and lines crossfade.
 * Shouted lines flip to heavy blue-and-red capitals; a duet's second singer gets the white version.
 */
export class BratRenderer implements Renderer {
  private readonly wrap: HTMLElement;
  private readonly host: HTMLElement;
  private lines: Line[] = [];
  private marks: number[] = [];
  private segments: LoudSegment[] = [];
  private loud: LoudScores = { score: [], rank: [] };
  private voices: ReturnType<typeof singerSides> = null;
  private shown: Shown | null = null;
  private fittedScale = 1;

  constructor(root: HTMLElement) {
    this.wrap = el("div", "bl-brat", root);
    el("div", "bl-brat-bg", this.wrap);
    this.host = el("div", "bl-brat-host", this.wrap);
  }

  setLyrics(lyrics: SyncedLyrics): void {
    this.lines = lyrics.lines;
    this.loud = scoreLoudness(this.lines, this.segments);
    this.voices = null;
    this.drop();
  }

  setLoudness(segments: LoudSegment[]): void {
    this.segments = segments;
    this.marks = onsets([...segments].sort((a, b) => a.startMs - b.startMs));
    this.loud = scoreLoudness(this.lines, segments);
  }

  setSingers(singers: Array<string[] | null> | null): void {
    this.voices = singers && singers.length === this.lines.length ? singerSides(singers) : null;
    this.drop();
  }

  private shout(): number {
    const v = Number.parseFloat(getComputedStyle(this.wrap).getPropertyValue("--bl-chat-shout"));
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.5;
  }

  private textScale(): number {
    const v = Number.parseFloat(getComputedStyle(this.wrap).getPropertyValue("--bl-scale"));
    return Number.isFinite(v) && v > 0 ? v : 1;
  }

  private drop(): void {
    if (!this.shown) return;
    const node = this.shown.node;
    this.shown = null;
    if (reducedMotion()) {
      node.remove();
      return;
    }
    node.classList.add("bl-brat-out");
    setTimeout(() => node.remove(), FADE_MS + 40);
  }

  private build(index: number): Shown {
    const line = this.lines[index]!;
    const loud = isShouted(this.loud, index, this.shout());
    this.wrap.classList.toggle("bl-brat-loud", loud);
    this.wrap.classList.toggle("bl-brat-alt", this.voices?.side[index] === 1);

    const node = el("div", "bl-brat-block", this.host);
    const timed = line.timing === "estimated" && this.marks.length ? snapToOnsets(line.words, this.marks) : line.words;
    const words: Shown["words"] = [];
    timed.forEach((w, i) => {
      const text = w.text.trim();
      if (!text) return;
      if (words.length) node.append(" ");
      const span = el("span", "bl-brat-w", node);
      span.textContent = text;
      words.push({ node: span, startMs: i === 0 ? line.startMs : w.startMs });
    });

    // Fit: the biggest size where the block stays inside the screen and no word spills out.
    const area = { w: this.host.clientWidth || 800, h: this.host.clientHeight || 450 };
    // The Text size slider grows or shrinks the block, within the screen.
    const scale = this.textScale();
    this.fittedScale = scale;
    const width = Math.min(area.w * 0.94, blockWidth(area) * scale);
    // Shouted lines are full-width heavy capitals, not squeezed.
    node.style.width = `${width / (loud ? 1 : SQUISH)}px`;
    const maxH = Math.min(area.h * 0.94, area.h * 0.78 * scale);
    const size = fitFontSize(12, Math.max(14, width * 0.3), (px) => {
      node.style.fontSize = `${px}px`;
      if (node.offsetHeight > maxH) return false;
      return words.every((w) => w.node.offsetWidth <= node.clientWidth + 0.5);
    });
    node.style.fontSize = `${size}px`;
    // One row reads left-aligned; a block of rows is stretched edge to edge.
    const rows = Math.round(node.offsetHeight / (size * 1.02));
    node.classList.toggle("bl-brat-justify", rows > 1 && !loud);
    return { index, node, words, revealed: 0 };
  }

  private active(positionMs: number): number {
    const i = findStarted(this.lines, positionMs);
    if (i < 0) return -1;
    const line = this.lines[i]!;
    if (!line.text.trim()) return -1;
    return positionMs <= line.endMs + LINGER_MS ? i : -1;
  }

  update(positionMs: number): void {
    const index = this.active(positionMs);
    // Text size changed while a line is up: lay it out again at the new size.
    if (this.shown && index === this.shown.index && this.textScale() !== this.fittedScale) {
      const revealed = this.shown.revealed;
      this.shown.node.remove();
      this.shown = this.build(index);
      for (let i = 0; i < revealed && i < this.shown.words.length; i++) this.shown.words[i]!.node.classList.add("bl-brat-on");
      this.shown.revealed = revealed;
    }
    if (index !== (this.shown?.index ?? -1)) {
      this.drop();
      if (index >= 0) this.shown = this.build(index);
      else this.wrap.classList.remove("bl-brat-loud", "bl-brat-alt");
    }
    const shown = this.shown;
    if (!shown) return;
    let revealed = 0;
    while (revealed < shown.words.length && (revealed === 0 || shown.words[revealed]!.startMs <= positionMs)) revealed++;
    for (let i = shown.revealed; i < revealed; i++) shown.words[i]!.node.classList.add("bl-brat-on");
    shown.revealed = Math.max(shown.revealed, revealed);
  }

  destroy(): void {
    this.wrap.remove();
  }
}
