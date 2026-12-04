import { singerSides } from "../lyrics/genius";
import { findStarted, type Line, type SyncedLyrics } from "../lyrics/model";
import { isShouted, scoreLoudness, type LoudScores, type LoudSegment } from "../timing/loudness";
import { onsets, snapToOnsets } from "../timing/onsets";
import { el, hash, reducedMotion, rng, type Renderer } from "./types";

const LINGER_MS = 2000;
const OUT_MS = 380;
const SVG_NS = "http://www.w3.org/2000/svg";
const FONT = `"BL Anton", Impact, sans-serif`;
/** Anton's cap height as a share of the font size. Measured once the font is in. */
let capRatio = 0.735;
let uid = 0;

/** One piece of a lockup, in a 100-wide box: the text, where it sits, and which words it holds. */
export interface Part {
  text: string;
  words: number[];
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Advance width of `text` per 1px of font size. */
export type Measure = (text: string) => number;
const roughMeasure: Measure = (t) => t.length * 0.46;

/**
 * Packs a phrase into a square-ish block like the poster's WORDS/ARE/WEAPONS lockup: the first
 * letter huge on the left, the rest of the first word and the next word stacked beside it, and the
 * remaining words in full-width rows underneath. Every piece is stretched to fill its slot.
 */
export function lockup(words: string[], measure: Measure = roughMeasure): { parts: Part[]; h: number } {
  const W = words.map((w) => w.toUpperCase()).filter(Boolean);
  if (!W.length) return { parts: [], h: 0 };
  const first = W[0]!;
  const big = first[0]!;
  const stack: Array<{ text: string; words: number[] }> = [];
  if (first.length > 1) stack.push({ text: first.slice(1), words: [0] });
  let i = 1;
  while (stack.length < 2 && i < W.length) {
    stack.push({ text: W[i]!, words: [i] });
    i++;
  }
  // The rest: full-width rows of about a dozen letters each, at most three.
  const rest = W.slice(i);
  const rows: Array<{ text: string; words: number[] }> = [];
  const restChars = rest.join(" ").length;
  const rowsN = rest.length ? Math.min(3, Math.max(1, Math.round(restChars / 12)), rest.length) : 0;
  const per = restChars / Math.max(1, rowsN);
  let cur: { text: string; words: number[] } | null = null;
  rest.forEach((w, k) => {
    if (!cur || (cur.text.length + w.length / 2 > per && rows.length < rowsN)) {
      cur = { text: w, words: [i + k] };
      rows.push(cur);
    } else {
      cur.text += ` ${w}`;
      cur.words.push(i + k);
    }
  });

  const gap = 2.4;
  const topH = stack.length ? 66 : rows.length ? 56 : 100;
  const parts: Part[] = [];
  // The big letter is as wide as it naturally is at that height, within reason.
  const bigW = stack.length ? Math.min(32, Math.max(12, ((measure(big) / capRatio) * topH) * 1.05)) : 100;
  parts.push({ text: big, words: [0], x: 0, y: 0, w: stack.length ? bigW : rows.length ? 100 : 100, h: topH });
  if (!stack.length && rows.length) parts[0]!.w = Math.min(100, Math.max(30, ((measure(big) / capRatio) * topH) * 1.2));
  const sx = bigW + gap;
  const sh = stack.length === 2 ? (topH - gap) / 2 : topH;
  stack.forEach((s, k) => parts.push({ text: s.text, words: s.words, x: sx, y: k * (sh + gap), w: 100 - sx, h: sh }));
  let y = topH + gap;
  const rh = rows.length ? Math.max(16, 34 - rows.length * 4) : 0;
  for (const r of rows) {
    parts.push({ text: r.text, words: r.words, x: 0, y, w: 100, h: rh });
    y += rh + gap;
  }
  return { parts, h: rows.length ? y - gap : topH };
}

/**
 * The song's hook: the line sung most often, preferring short punchy ones. It becomes the
 * wallpaper the whole song is printed over.
 */
export function hookLine(lines: Array<{ text: string }>): string {
  const counts = new Map<string, { n: number; text: string }>();
  for (const l of lines) {
    const text = l.text.replace(/[()]/g, "").trim();
    const words = text.split(/\s+/).filter(Boolean).length;
    if (words < 2 || words > 7) continue;
    const key = text.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "");
    const c = counts.get(key) ?? { n: 0, text };
    c.n++;
    counts.set(key, c);
  }
  let best: { n: number; text: string } | null = null;
  for (const c of counts.values()) {
    const shorter = best && c.n === best.n && c.text.split(/\s+/).length < best.text.split(/\s+/).length;
    if (!best || c.n > best.n || shorter) best = c;
  }
  return best?.text ?? lines.find((l) => l.text.trim())?.text.trim() ?? "";
}

/** Draws a lockup as SVG text into `g`, scaled so the box is `size` wide. Returns the text nodes per word. */
function drawLockup(g: SVGGElement, parts: Part[], size: number, measure: Measure): Map<number, SVGElement[]> {
  const byWord = new Map<number, SVGElement[]>();
  const k = size / 100;
  for (const p of parts) {
    const fs = (p.h * k) / capRatio;
    const text = document.createElementNS(SVG_NS, "text");
    text.setAttribute("x", (p.x * k).toFixed(1));
    text.setAttribute("y", ((p.y + p.h) * k).toFixed(1));
    text.setAttribute("font-size", fs.toFixed(1));
    // Set on the element itself: CSS selectors do not reach copies drawn through <use>.
    text.setAttribute("font-family", FONT);
    // Stretch to fill the slot, but never more than about twice its natural width.
    const natural = measure(p.text) * fs;
    const slot = p.w * k;
    text.setAttribute("textLength", Math.min(slot, natural * 2.3).toFixed(1));
    text.setAttribute("lengthAdjust", "spacingAndGlyphs");
    const words = p.text.split(" ");
    words.forEach((w, j) => {
      const span = document.createElementNS(SVG_NS, "tspan");
      span.textContent = j ? ` ${w}` : w;
      text.appendChild(span);
      const wi = p.words[j] ?? p.words[0]!;
      byWord.set(wi, [...(byWord.get(wi) ?? []), span]);
    });
    g.appendChild(text);
  }
  return byWord;
}

interface Piece {
  index: number;
  node: Element;
  words: Array<{ nodes: Element[]; startMs: number }>;
  revealed: number;
}

/**
 * Riot: a protest poster. Red paper wallpapered with the song's hook in black, crushed condensed
 * lockups; the line being sung is slammed in the middle in white, word by word, distressed like a
 * worn screen print, with the next line in small capitals underneath. Shouted lines shake the
 * wall; a duet's second singer prints in yellow.
 */
export class RiotRenderer implements Renderer {
  private readonly wrap: HTMLElement;
  private readonly svg: SVGSVGElement;
  private wall: SVGGElement;
  private readonly wallLayer: SVGGElement;
  private subTimer = 0;
  private readonly centre: SVGGElement;
  /** What the wall currently repeats. */
  private wallText = "";
  private readonly sub: HTMLElement;
  private readonly ids = ++uid;
  private lines: Line[] = [];
  private marks: number[] = [];
  private segments: LoudSegment[] = [];
  private loud: LoudScores = { score: [], rank: [] };
  private voices: ReturnType<typeof singerSides> = null;
  private piece: Piece | null = null;
  private fitted = "";
  private hook = "";
  private readonly canvas = typeof document !== "undefined" ? document.createElement("canvas") : null;
  private readonly widths = new Map<string, number>();

  constructor(root: HTMLElement) {
    this.wrap = el("div", "bl-riot", root);
    this.svg = document.createElementNS(SVG_NS, "svg");
    this.svg.setAttribute("class", "bl-riot-svg");
    this.svg.innerHTML =
      `<defs><filter id="bl-riot-rough-${this.ids}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 0 0 0 2.2" result="holes"/><feComposite in="d" in2="holes" operator="in"/></filter>` +
      `<filter id="bl-riot-worn-${this.ids}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="2" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.1 .7" numOctaves="2" seed="5" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 0 0 0 2.4" result="holes"/><feComposite in="d" in2="holes" operator="in"/></filter></defs>`;
    this.wallLayer = document.createElementNS(SVG_NS, "g");
    this.wallLayer.setAttribute("class", "bl-riot-walls");
    this.wallLayer.setAttribute("filter", `url(#bl-riot-rough-${this.ids})`);
    this.wall = this.newWall();
    this.wallLayer.appendChild(this.wall);
    this.centre = document.createElementNS(SVG_NS, "g");
    this.svg.append(this.wallLayer, this.centre);
    this.wrap.appendChild(this.svg);
    this.sub = el("div", "bl-riot-sub", this.wrap);
    el("div", "bl-riot-grain", this.wrap);
    void document.fonts?.load(`100px "BL Anton"`).then(() => {
      const ctx = this.canvas?.getContext("2d");
      if (ctx) {
        ctx.font = `100px ${FONT}`;
        const m = ctx.measureText("HEWN");
        if (m.actualBoundingBoxAscent) capRatio = m.actualBoundingBoxAscent / 100;
      }
      this.widths.clear();
      this.fitted = "";
    });
  }

  private readonly measure: Measure = (text) => {
    let w = this.widths.get(text);
    if (w === undefined) {
      const ctx = this.canvas?.getContext("2d");
      if (ctx) {
        ctx.font = `100px ${FONT}`;
        w = ctx.measureText(text).width / 100;
      } else w = roughMeasure(text);
      this.widths.set(text, w);
    }
    return w;
  };

  setLyrics(lyrics: SyncedLyrics): void {
    this.lines = lyrics.lines;
    this.loud = scoreLoudness(this.lines, this.segments);
    this.voices = null;
    this.hook = hookLine(this.lines);
    this.wallText = this.hook;
    this.fitted = "";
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

  private cssNumber(name: string, fallback: number): number {
    const v = Number.parseFloat(getComputedStyle(this.wrap).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  }

  private area(): { w: number; h: number } {
    return { w: this.wrap.clientWidth || 800, h: this.wrap.clientHeight || 450 };
  }

  private newWall(): SVGGElement {
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("class", "bl-riot-wall");
    return g;
  }

  /** Words for the wall: the line, at most six words so the tile stays bold. */
  private static wallWords(text: string): string[] {
    return text.replace(/[()]/g, "").trim().split(/\s+/).filter(Boolean).slice(0, 6);
  }

  /**
   * The wallpaper: a lockup tiled in a staggered grid over the whole page. It repeats the line
   * being sung, so the wall changes with the song; `fade` crossfades from the old wall.
   */
  private buildWall(fade = false): void {
    const area = this.area();
    this.svg.setAttribute("viewBox", `0 0 ${area.w} ${area.h}`);
    this.svg.setAttribute("width", String(area.w));
    this.svg.setAttribute("height", String(area.h));
    const old = this.wall;
    this.wall = this.newWall();
    old.after(this.wall);
    if (fade && !reducedMotion()) {
      old.classList.add("bl-riot-wall-out");
      this.wall.classList.add("bl-riot-wall-in");
      setTimeout(() => old.remove(), 900);
    } else old.remove();
    const text = this.wallText || this.hook;
    const { parts, h } = lockup(RiotRenderer.wallWords(text), this.measure);
    if (!parts.length) return;
    const size = Math.max(90, area.h * 0.38);
    const tileH = (h / 100) * size;
    const gx = size * 0.07;
    const gy = size * 0.07;
    const random = rng(hash(text));
    const tileId = `bl-riot-tile-${this.ids}-${++uid}`;
    const tile = document.createElementNS(SVG_NS, "g");
    tile.setAttribute("id", tileId);
    drawLockup(tile, parts, size, this.measure);
    const defs = this.svg.querySelector("defs")!;
    // Keep the outgoing tile until its wall has faded.
    const stale = [...defs.querySelectorAll("[id^='bl-riot-tile-']")];
    setTimeout(() => stale.forEach((n) => n.remove()), fade ? 950 : 0);
    defs.appendChild(tile);
    let row = 0;
    for (let y = -tileH * random(); y < area.h; y += tileH + gy, row++) {
      const shift = row % 2 ? -(size + gx) * 0.5 : -(size + gx) * random() * 0.3;
      for (let x = shift; x < area.w; x += size + gx) {
        const use = document.createElementNS(SVG_NS, "use");
        use.setAttribute("href", `#${tileId}`);
        use.setAttribute("x", x.toFixed(1));
        use.setAttribute("y", y.toFixed(1));
        this.wall.appendChild(use);
      }
    }
  }

  private drop(): void {
    if (!this.piece) return;
    const node = this.piece.node;
    this.piece = null;
    if (reducedMotion()) {
      node.remove();
      return;
    }
    node.classList.add("bl-riot-out");
    setTimeout(() => node.remove(), OUT_MS + 100);
  }

  private build(index: number): Piece {
    const line = this.lines[index]!;
    const area = this.area();
    const scale = this.cssNumber("--bl-scale", 1);
    const loud = isShouted(this.loud, index, this.cssNumber("--bl-chat-shout", 0.5));
    const alt = this.voices?.side[index] === 1;
    const timed = line.timing === "estimated" && this.marks.length ? snapToOnsets(line.words, this.marks) : line.words;
    const all = timed.map((w, i) => ({ text: w.text.replace(/[()]/g, "").trim().toUpperCase(), startMs: i === 0 ? line.startMs : w.startMs })).filter((w) => w.text);
    const { parts, h } = lockup(
      all.map((w) => w.text),
      this.measure,
    );
    // The lockup is as big as fits a box in the middle, leaving the wall showing all round.
    const maxW = Math.min(area.w * 0.62, area.h * (loud ? 1.05 : 0.9)) * scale;
    const maxH = area.h * (loud ? 0.72 : 0.62) * scale;
    const size = Math.min(maxW, (maxH * 100) / Math.max(1, h));
    const boxH = (h / 100) * size;
    const random = rng(hash(`${index}:${line.text}`));
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("class", `bl-riot-line${loud ? " bl-riot-loud" : ""}${alt ? " bl-riot-alt" : ""}`);
    const x = (area.w - size) / 2;
    const y = (area.h - boxH) / 2 - area.h * 0.035;
    const tilt = (random() - 0.5) * 2.4;
    g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(2)} ${(size / 2).toFixed(1)} ${(boxH / 2).toFixed(1)})`);
    const pad = size * 0.05;
    g.style.setProperty("--rim", `${Math.max(3, size * 0.022).toFixed(1)}px`);
    const ink = document.createElementNS(SVG_NS, "g");
    ink.setAttribute("class", "bl-riot-ink");
    ink.setAttribute("filter", `url(#bl-riot-worn-${this.ids})`);
    g.appendChild(ink);
    const byWord = drawLockup(ink, parts, size, this.measure);
    this.centre.appendChild(g);
    this.sub.style.top = `${(y + boxH + pad * 0.9).toFixed(1)}px`;
    this.sub.style.fontSize = `${Math.max(10, size * 0.042).toFixed(1)}px`;
    this.sub.style.width = `${size.toFixed(1)}px`;
    this.setSub(this.nextText(index));
    if (loud && !reducedMotion()) this.wall.animate([{ transform: "translate(0,0)" }, { transform: "translate(-6px,4px)" }, { transform: "translate(5px,-3px)" }, { transform: "translate(0,0)" }], { duration: 300, easing: "ease-out" });
    const words = all.map((w, i) => ({ nodes: byWord.get(i) ?? [], startMs: w.startMs })).filter((w) => w.nodes.length);
    words.sort((a, b) => a.startMs - b.startMs);
    return { index, node: g, words, revealed: 0 };
  }

  /** Swaps the caption's text with a short fade, never a blink. */
  private setSub(text: string): void {
    clearTimeout(this.subTimer);
    const showing = this.sub.classList.contains("bl-riot-on") && this.sub.textContent;
    if (!showing || reducedMotion()) {
      this.sub.textContent = text;
      this.sub.classList.toggle("bl-riot-on", !!text);
      return;
    }
    this.sub.classList.remove("bl-riot-on");
    this.subTimer = window.setTimeout(() => {
      this.sub.textContent = text;
      this.sub.classList.toggle("bl-riot-on", !!text);
    }, 260);
  }

  private nextText(index: number): string {
    for (let i = index + 1; i < this.lines.length; i++) {
      const t = this.lines[i]!.text.replace(/[()]/g, "").trim();
      if (t) return t.toUpperCase();
    }
    return "";
  }

  private active(positionMs: number): number {
    const i = findStarted(this.lines, positionMs);
    if (i < 0) return -1;
    const line = this.lines[i]!;
    if (!line.text.trim()) return -1;
    return positionMs <= line.endMs + LINGER_MS ? i : -1;
  }

  private reveal(piece: Piece, count: number, animate: boolean): void {
    for (let i = piece.revealed; i < count; i++) {
      for (const n of piece.words[i]!.nodes) {
        n.classList.add("bl-riot-on");
        if (!animate) n.classList.add("bl-riot-still");
      }
    }
    piece.revealed = Math.max(piece.revealed, count);
  }

  update(positionMs: number): void {
    if (!this.lines.length) return;
    const area = this.area();
    const key = `${area.w}x${area.h}@${this.cssNumber("--bl-scale", 1)}`;
    const relayout = key !== this.fitted;
    if (relayout) {
      this.fitted = key;
      this.buildWall();
    }
    const index = this.active(positionMs);
    if (this.piece && relayout && index === this.piece.index) {
      const revealed = this.piece.revealed;
      this.piece.node.remove();
      this.piece = this.build(index);
      this.reveal(this.piece, revealed, false);
    }
    if (index !== (this.piece?.index ?? -1)) {
      this.drop();
      if (index >= 0) {
        const text = RiotRenderer.wallWords(this.lines[index]!.text).join(" ");
        if (text && text.toUpperCase() !== this.wallText.toUpperCase()) {
          this.wallText = text;
          this.buildWall(true);
        }
        this.piece = this.build(index);
      }
      else {
        clearTimeout(this.subTimer);
        this.sub.classList.remove("bl-riot-on");
      }
    }
    const piece = this.piece;
    if (!piece) return;
    let count = 0;
    while (count < piece.words.length && (count === 0 || piece.words[count]!.startMs <= positionMs)) count++;
    this.reveal(piece, count, true);
  }

  destroy(): void {
    clearTimeout(this.subTimer);
    this.wrap.remove();
  }
}
