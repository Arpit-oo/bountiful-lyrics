import { singerSides } from "../lyrics/genius";
import { findStarted, type Line, type SyncedLyrics } from "../lyrics/model";
import { isShouted, scoreLoudness, type LoudScores, type LoudSegment } from "../timing/loudness";
import { onsets, snapToOnsets } from "../timing/onsets";
import { partitionRows } from "./rows";
import { mix } from "../color";
import { BRIGHT_INKS, hsv, hsvHex, hueGap, nearest, STRONG_INKS } from "./inks";
import { findSticker, STICKERS } from "./stickers";
import { el, hash, reducedMotion, rng, type Renderer } from "./types";

const LINGER_MS = 1800;
const OUT_MS = 700;
const SVG_NS = "http://www.w3.org/2000/svg";
const STAMP_FONT = `"BL Anton", Impact, sans-serif`;
/** Stamp capitals are drawn a little taller than the face, like the poster's condensed red type. */
const STAMP_TALL = 1.24;
/** Rows of the lyric wall that fit on screen at the default text size. */
const WALL_ROWS = 23;
let uid = 0;

/** How many stamp rows a line of `words` words gets: few words stay big. */
export function stampRows(words: number): number {
  if (words <= 2) return 1;
  if (words <= 5) return 2;
  return 3;
}

/**
 * Which past lines get a word inked over, and which word. Seeded by the song, so the same song
 * always wears the same way. Roughly one line in three; never the very short ones.
 */
export function redactions(lines: Array<{ words: Array<{ text: string }> }>, seed: number): Map<number, number> {
  const random = rng(seed);
  const out = new Map<number, number>();
  lines.forEach((line, i) => {
    const n = line.words.filter((w) => w.text.trim()).length;
    const roll = random();
    const pick = random();
    if (n >= 3 && roll < 0.34) out.set(i, Math.floor(pick * n));
  });
  return out;
}

/**
 * Toner blots for a wall `w` wide and `h` tall: streaky smears, mostly down the right edge and a
 * few on the left, the way a worn photocopier drops ink. Each blot is a stack of streaks.
 */
export function blots(w: number, h: number, row: number, seed: number): Array<Array<{ x: number; y: number; w: number; h: number }>> {
  const random = rng(seed);
  const count = Math.max(3, Math.round((h / (row * WALL_ROWS)) * 5));
  const out: Array<Array<{ x: number; y: number; w: number; h: number }>> = [];
  for (let b = 0; b < count; b++) {
    const right = random() < 0.72;
    const x0 = right ? w * (0.66 + random() * 0.22) : -w * 0.03 + random() * w * 0.06;
    const bw = right ? w * (0.1 + random() * 0.26) : w * (0.06 + random() * 0.12);
    const y0 = random() * h;
    const bh = row * (2 + random() * 6);
    const streaks: Array<{ x: number; y: number; w: number; h: number }> = [];
    for (let y = y0; y < y0 + bh; y += row * (0.35 + random() * 0.35)) {
      const sw = bw * (0.45 + random() * 0.65);
      streaks.push({ x: x0 + (random() - 0.4) * bw * 0.4, y, w: sw, h: row * (0.35 + random() * 0.55) });
    }
    out.push(streaks);
  }
  return out;
}

const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
};
const xy = (deg: number, r: number) => {
  const [x, y] = at(deg, r).split(",");
  return `cx="${x}" cy="${y}"`;
};

/** Nautical star: five points, each split into a solid half and a paper half. */
const STAR = Array.from({ length: 5 }, (_, k) => {
  const tip = -90 + k * 72;
  return `<polygon class="p" points="0,0 ${at(tip - 36, 19)} ${at(tip, 48)}"/><polygon class="i" points="0,0 ${at(tip + 36, 19)} ${at(tip, 48)}"/>`;
}).join("");
const SUN_RAYS = Array.from({ length: 12 }, (_, k) => `<polygon class="i" points="${at(k * 30 - 7, 25)} ${at(k * 30, 48)} ${at(k * 30 + 7, 25)}"/>`).join("");
const PETALS = Array.from({ length: 5 }, (_, k) => `<circle class="${k % 2 ? "p" : "i"}" ${xy(k * 72 - 90, 23)} r="17"/>`).join("");

/**
 * Stamp glyphs in tattoo-flash style, drawn in the stamp ink with highlights in the second ink.
 * Classes: i = solid ink, p = second-ink fill with an ink outline, s = ink line.
 */
export const ZINE_GLYPHS = {
  star: STAR,
  sparkle: `<path class="i" d="M0-48C4-12 12-4 48 0 12 4 4 12 0 48-4 12-12 4-48 0-12-4-4-12 0-48Z"/><path class="p" d="M30-44C31-34 33-32 43-31 33-30 31-28 30-18 29-28 27-30 17-31 27-32 29-34 30-44Z"/>`,
  heart: `<path class="i" d="M0 38C-30 18-46 2-46-16-46-32-34-42-21-42-10-42-3-35 0-27 3-35 10-42 21-42 34-42 46-32 46-16 46 2 30 18 0 38Z"/><path class="p" d="M-31-25C-25-33-15-33-11-27-19-27-25-22-28-14-33-17-34-21-31-25Z"/>`,
  broken: `<path class="i" transform="translate(-5 2) rotate(-7)" d="M-1 38C-30 18-46 2-46-16-46-32-34-42-21-42-10-42-3-35-1-27L-9-12 2-1-7 13Z"/><path class="p" transform="translate(5 -2) rotate(7)" d="M3 38C30 18 46 2 46-16 46-32 34-42 21-42 10-42 3-35 1-27L-6-12 5-1-3 13Z"/>`,
  moon: `<path class="i" d="M10-44A44 44 0 1 0 44 18 34 34 0 1 1 10-44Z"/><polygon class="p" points="30,-38 33,-29 42,-28 35,-22 37,-13 30,-18 23,-13 25,-22 18,-28 27,-29"/>`,
  sun: `${SUN_RAYS}<circle class="p" r="21"/><circle class="i" r="11"/>`,
  flame: `<path class="i" d="M0 46C-26 46-38 28-34 8-30-10-14-16-14-34-2-26 4-14 2-2 10-10 12-22 8-46 30-30 40-6 36 14 32 34 20 46 0 46Z"/><path class="p" d="M0 40C-12 40-18 30-14 20-10 10-2 8 0-4 8 6 14 16 12 26 10 36 6 40 0 40Z"/>`,
  bolt: `<polygon class="i" points="10,-48 -28,6 -4,6 -14,48 28,-8 4,-8"/><polygon class="p" points="5,-28 -14,2 0,2"/>`,
  skull: `<path class="i" d="M-34-6C-34-30-18-44 0-44 18-44 34-30 34-6 34 8 26 14 22 16V34H-22V16C-26 14-34 8-34-6Z"/><circle class="p" cx="-13" cy="-6" r="9"/><circle class="p" cx="13" cy="-6" r="9"/><polygon class="p" points="0,6 -5,15 5,15"/><path class="s s2" d="M-10 23V34M0 23V34M10 23V34"/>`,
  dagger: `<polygon class="p" points="0,-50 8,8 -8,8"/><rect class="i" x="-22" y="8" width="44" height="8" rx="3"/><rect class="i" x="-5" y="16" width="10" height="22"/><circle class="i" cy="43" r="7"/>`,
  crown: `<polygon class="i" points="-42,30 -46,-22 -22,2 0,-36 22,2 46,-22 42,30"/><rect class="p" x="-38" y="14" width="76" height="10" rx="2"/><circle class="i" cx="-46" cy="-25" r="6"/><circle class="i" cy="-39" r="6"/><circle class="i" cx="46" cy="-25" r="6"/>`,
  diamond: `<polygon class="i" points="-42,-14 -22,-36 22,-36 42,-14 0,42"/><polygon class="p" points="-20,-14 0,-34 20,-14 0,32"/>`,
  flower: `${PETALS}<circle class="i" r="12"/><circle class="p" r="5"/>`,
  eye: `<path class="p" d="M-48 0C-26-30 26-30 48 0 26 30-26 30-48 0Z"/><circle class="i" r="17"/><circle class="p" cx="-6" cy="-6" r="5"/><path class="s" d="M-30-27-36-37M0-33V-45M30-27 36-37"/>`,
  tear: `<path class="i" d="M0-46C14-20 30-2 30 16 30 34 16 46 0 46-16 46-30 34-30 16-30-2-14-20 0-46Z"/><path class="p" d="M-15 15C-15 5-9-5-5-12-7 0-7 8-3 19Z"/>`,
  anchor: `<circle class="s" cy="-36" r="8"/><path class="s" d="M0-28V42M-18-16H18M-34 12C-30 34-12 42 0 42 12 42 30 34 34 12"/><polygon class="i" points="-43,15 -25,15 -34,0"/><polygon class="i" points="43,15 25,15 34,0"/>`,
  swallow: `<path class="i" d="M-48-6C-32-14-16-10-6-2L10-28C15-15 13-4 6 4L48-12 20 12 40 32 8 17C-6 23-24 19-34 6Z"/><path class="p" d="M-31 0C-23-4-15-2-9 4-17 8-25 6-31 0Z"/>`,
  notes: `<ellipse class="i" cx="-22" cy="30" rx="13" ry="9" transform="rotate(-20 -22 30)"/><ellipse class="i" cx="26" cy="20" rx="13" ry="9" transform="rotate(-20 26 20)"/><path class="s" d="M-11 28V-26M37 18V-38"/><polygon class="p" points="-14,-32 40,-46 40,-30 -14,-16"/>`,
} as const;
export type ZineGlyph = keyof typeof ZINE_GLYPHS;

/** Which glyph each Texting sticker becomes on a Zine stamp, so the same words call them up. */
const FROM_STICKER: Record<string, ZineGlyph> = {
  heart: "heart", kiss: "heart", smitten: "heart", lipstick: "heart", bouquet: "flower", rose: "flower", flower: "flower", blossom: "flower",
  broken: "broken", moon: "moon", sleep: "moon", planet: "moon", sun: "sun", rainbow: "sun", fire: "flame", volcano: "flame",
  voltage: "bolt", boom: "bolt", bomb: "bolt", gun: "bolt", skull: "skull", ghost: "skull", devil: "skull", dagger: "dagger", swords: "dagger",
  crown: "crown", money: "diamond", gem: "diamond", ring: "diamond", eyes: "eye", cry: "tear", rain: "tear", wave: "anchor", island: "anchor",
  dove: "swallow", butterfly: "swallow", plane: "swallow", rocket: "swallow", angel: "swallow", music: "notes", disco: "notes", party: "notes",
  star: "star", sparkles: "sparkle",
};

/**
 * The glyph a line gets, and the word it sits by. A word with a meaning (love, night, fire...)
 * calls up its own glyph; otherwise a nautical star or a sparkle between the first two words.
 */
export function pickGlyph(words: string[], seed: number): { glyph: ZineGlyph; word: number; keyword: boolean } {
  const hit = findSticker(words);
  const glyph = hit ? FROM_STICKER[STICKERS[hit.sticker]!.id] : undefined;
  if (hit && glyph) return { glyph, word: hit.word, keyword: true };
  return { glyph: seed % 3 === 2 ? "sparkle" : "star", word: Math.min(1, words.length - 1), keyword: false };
}

function drawGlyph(parent: HTMLElement, glyph: ZineGlyph, size: number): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "-52 -52 104 104");
  svg.setAttribute("class", `bl-zine-star bl-zine-g-${glyph}`);
  svg.style.width = svg.style.height = `${size}px`;
  svg.innerHTML = ZINE_GLYPHS[glyph];
  parent.appendChild(svg);
  return svg;
}

export type ZinePaper = "classic" | "album" | "night" | "custom";

/** Paper, wall text, stamp ink, a light second ink (glyph highlights, cover print) and the duet ink. */
export interface ZinePalette {
  paper: string;
  text: string;
  stamp: string;
  pop: string;
  alt: string;
  dark: boolean;
}

const CLASSIC: ZinePalette = { paper: "#ece3cb", text: "#2b2621", stamp: "#e3202c", pop: "#f3c9bd", alt: "#2340d6", dark: false };

/**
 * The sheet's colours. "classic": cream, warm black and red, like the poster. "album": paper
 * tinted by the cover, text in a deep shade of it and a strong riso ink for the stamp that stands
 * off the paper. "night": dark paper, pale text, a bright ink matched to the cover. "custom": the
 * listener's own three colours. Grey covers get the classic sheet.
 */
export function zinePalette(primary: string, _secondary: string, mode: ZinePaper, custom?: { paper: string; text: string; stamp: string }): ZinePalette {
  if (mode === "custom" && custom && hsv(custom.paper) && hsv(custom.text) && hsv(custom.stamp)) {
    const paper = custom.paper.trim();
    const stamp = custom.stamp.trim();
    return { paper, text: custom.text.trim(), stamp, pop: mix(stamp, paper, 0.68), alt: custom.text.trim(), dark: hsv(paper)!.v < 0.45 };
  }
  const a = hsv(primary);
  const coloured = !!a && a.s > 0.15;
  if (mode === "night") {
    const stamp = coloured ? nearest(BRIGHT_INKS, a!.h) : BRIGHT_INKS[0];
    return { paper: "#16131a", text: "#e8e0cc", stamp: stamp.ink, pop: hsvHex(stamp.hue, 0.45, 0.42), alt: nearest(BRIGHT_INKS, stamp.hue + 150, stamp).ink, dark: true };
  }
  if (mode !== "album" || !coloured) return CLASSIC;
  // The stamp is the cover's own colour as a strong riso ink, on paper tinted the same way.
  const stamp = nearest(STRONG_INKS, a!.h);
  return {
    paper: hsvHex(a!.h, 0.13, 0.95),
    text: hsvHex(a!.h, 0.5, 0.22),
    stamp: stamp.ink,
    pop: hsvHex(a!.h, 0.22, 0.99),
    alt: nearest(STRONG_INKS, stamp.hue + 120, stamp).ink,
    dark: false,
  };
}

interface Stamp {
  index: number;
  node: HTMLElement;
  words: Array<{ node: HTMLElement; startMs: number }>;
  revealed: number;
}

/**
 * Zine: the whole song as a justified wall of photocopied type on cream paper, scrolling with the
 * singing. Lines still to come are faint, toner smears eat the edges, and sung lines sometimes get
 * a word inked out. Over it, the line being sung is stamped huge in grainy red condensed capitals,
 * word by word, with a nautical star. Shouted lines stamp wider; a duet's second singer stamps blue.
 */
export class ZineRenderer implements Renderer {
  private readonly wrap: HTMLElement;
  private readonly view: HTMLElement;
  private readonly wall: HTMLElement;
  private readonly stamps: HTMLElement;
  private readonly ids = ++uid;
  private lines: Line[] = [];
  private rows: HTMLElement[] = [];
  private marks: number[] = [];
  private segments: LoudSegment[] = [];
  private loud: LoudScores = { score: [], rank: [] };
  private voices: ReturnType<typeof singerSides> = null;
  private stamp: Stamp | null = null;
  private inked = new Map<number, HTMLElement>();
  private plan = new Map<number, number>();
  private focus = -2;
  private fitted = "";
  private inkFrom = "";
  private drawnWith = "";
  private stampInk: { ink: number; centre: number } | null = null;
  private stampFont = "";
  private readonly canvas = typeof document !== "undefined" ? document.createElement("canvas") : null;

  constructor(root: HTMLElement) {
    this.wrap = el("div", "bl-zine", root);
    el("div", "bl-zine-paper", this.wrap);
    // With an art backdrop, the cover is printed faintly onto the paper as a halftone.
    el("div", "bl-zine-art", el("div", "bl-zine-print", this.wrap));
    // Filters: rough photocopied type, and toner blots with wobbly, streaky edges.
    const defs = document.createElementNS(SVG_NS, "svg");
    defs.setAttribute("class", "bl-zine-defs");
    defs.setAttribute("aria-hidden", "true");
    defs.innerHTML =
      `<filter id="bl-zine-rough-${this.ids}" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="1" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G"/></filter>` +
      `<filter id="bl-zine-edge-${this.ids}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>` +
      `<filter id="bl-zine-blot-${this.ids}" x="-15%" y="-25%" width="130%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".018 .1" numOctaves="3" seed="7" result="warp"/><feDisplacementMap in="SourceGraphic" in2="warp" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    this.wrap.appendChild(defs);
    this.view = el("div", "bl-zine-view", this.wrap);
    this.wall = el("div", "bl-zine-wall", this.view);
    this.wall.style.filter = `url(#bl-zine-rough-${this.ids})`;
    this.wrap.style.setProperty("--z-edge", `url(#bl-zine-edge-${this.ids})`);
    this.stamps = el("div", "bl-zine-stamps", this.wrap);
    el("div", "bl-zine-grain", this.wrap);
    void document.fonts?.load(`100px "BL Anton"`).then(() => {
      this.stampInk = null;
      this.fitted = "";
    });
    void document.fonts?.load(`600 20px "BL Jost"`).then(() => {
      this.fitted = "";
    });
  }

  setLyrics(lyrics: SyncedLyrics): void {
    this.lines = lyrics.lines;
    this.loud = scoreLoudness(this.lines, this.segments);
    this.voices = null;
    this.plan = redactions(this.lines, hash(this.lines.map((l) => l.text).join("|")));
    this.fitted = "";
    this.focus = -2;
    this.dropStamp();
  }

  setLoudness(segments: LoudSegment[]): void {
    this.segments = segments;
    this.marks = onsets([...segments].sort((a, b) => a.startMs - b.startMs));
    this.loud = scoreLoudness(this.lines, segments);
  }

  setSingers(singers: Array<string[] | null> | null): void {
    this.voices = singers && singers.length === this.lines.length ? singerSides(singers) : null;
    this.dropStamp();
  }

  setArt(url: string | null): void {
    this.wrap.style.setProperty("--z-art", url ? `url(${JSON.stringify(url)})` : "none");
    this.wrap.dataset.art = url ? "1" : "0";
  }

  private stage(): DOMStringMap | undefined {
    return this.wrap.closest<HTMLElement>(".bl-stage")?.dataset;
  }

  /** Sets the sheet's colours from the Paper setting and the album. */
  private matchInks(): void {
    const css = getComputedStyle(this.wrap);
    const mode = (this.stage()?.zinePaper ?? "classic") as ZinePaper;
    const custom = { paper: css.getPropertyValue("--bl-zine-paper"), text: css.getPropertyValue("--bl-zine-text"), stamp: css.getPropertyValue("--bl-zine-stamp-ink") };
    const key = `${mode}|${css.getPropertyValue("--bl-album-a")}|${css.getPropertyValue("--bl-album-b")}|${custom.paper}|${custom.text}|${custom.stamp}`;
    if (key === this.inkFrom) return;
    this.inkFrom = key;
    const p = zinePalette(css.getPropertyValue("--bl-album-a"), css.getPropertyValue("--bl-album-b"), mode, custom);
    this.wrap.style.setProperty("--z-paper", p.paper);
    this.wrap.style.setProperty("--z-ink", p.text);
    this.wrap.style.setProperty("--z-red", p.stamp);
    this.wrap.style.setProperty("--z-pop", p.pop);
    this.wrap.style.setProperty("--z-alt", p.alt);
    this.wrap.dataset.dark = p.dark ? "1" : "0";
  }

  /** Everything that changes how the sheet is laid out or drawn. */
  private settingsKey(): string {
    const d = this.stage();
    const css = getComputedStyle(this.wrap);
    return `${d?.zinePaper}|${d?.zineSmears}|${css.getPropertyValue("--bl-zine-paper")}|${css.getPropertyValue("--bl-zine-text")}|${css.getPropertyValue("--bl-zine-stamp-ink")}|${css.getPropertyValue("--bl-zine-wall")}|${css.getPropertyValue("--bl-zine-stamp")}|${css.getPropertyValue("--bl-album-a")}`;
  }

  private cssNumber(name: string, fallback: number): number {
    const v = Number.parseFloat(getComputedStyle(this.wrap).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  }

  private area(): { w: number; h: number } {
    return { w: this.view.clientWidth || 800, h: this.view.clientHeight || 450 };
  }

  /** Lays the whole song out as the wall: one justified row per line, same size throughout. */
  private buildWall(): void {
    const area = this.area();
    const scale = this.cssNumber("--bl-scale", 1);
    const size = Math.max(11, (area.h / WALL_ROWS) * 0.78 * scale);
    const width = Math.min(area.w * 0.92, area.h * 1.6);
    this.wall.replaceChildren();
    this.inked.clear();
    this.wall.style.width = `${width}px`;
    this.wall.style.fontSize = `${size}px`;
    const makeRow = (text: string, cls: string) => {
      // Lines flow into each other as one justified block of type, like the poster's text page.
      const row = el("span", `bl-zine-row${cls}`, this.wall);
      const words = text.trim().split(/\s+/).filter(Boolean);
      if (!words.length) row.classList.add("bl-zine-gap");
      words.forEach((w, i) => {
        if (i) row.append(" ");
        el("span", "bl-zine-w", row).textContent = w;
      });
      this.wall.append(" ");
      return row;
    };
    // The sheet runs edge to edge: above the first line and below the last, the song carries on
    // (repeated) so there is never bare paper, like a page torn from a longer printout.
    const sung = this.lines.map((l) => l.text.trim()).filter(Boolean);
    // Lines flow several to a row now, so carry on for plenty of them to cover the page.
    const pad = (Math.ceil(WALL_ROWS / 2) + 3) * 5;
    if (sung.length) for (let k = pad; k >= 1; k--) makeRow(sung[(((sung.length - k) % sung.length) + sung.length) % sung.length]!, " bl-zine-fill");
    this.rows = this.lines.map((line) => makeRow(line.text, ""));
    if (sung.length) for (let k = 0; k < pad; k++) makeRow(sung[k % sung.length]!, " bl-zine-fill bl-zine-ahead");
    this.fitted = `${area.w}x${area.h}@${scale}`;
    this.focus = -2;
    if (this.stage()?.zineSmears === "0") return;
    const height = this.wall.scrollHeight;
    const row = size * 1.12;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "bl-zine-blots");
    svg.setAttribute("width", String(Math.ceil(width)));
    svg.setAttribute("height", String(Math.ceil(height)));
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("filter", `url(#bl-zine-blot-${this.ids})`);
    for (const blot of blots(width, height, row, hash(this.lines.map((l) => l.text).join("|")) ^ 0x9e37)) {
      for (const s of blot) {
        const r = document.createElementNS(SVG_NS, "rect");
        r.setAttribute("x", s.x.toFixed(1));
        r.setAttribute("y", s.y.toFixed(1));
        r.setAttribute("width", s.w.toFixed(1));
        r.setAttribute("height", s.h.toFixed(1));
        r.setAttribute("rx", (s.h * 0.4).toFixed(1));
        g.appendChild(r);
      }
    }
    svg.appendChild(g);
    this.wall.appendChild(svg);
  }

  /** Scrolls the wall so `index` sits a little above the middle, and fades the rows still to come. */
  private setFocus(index: number, animate: boolean): void {
    if (index === this.focus) return;
    const from = this.focus;
    this.focus = index;
    const area = this.area();
    const at = Math.max(0, index);
    const row = this.rows[at];
    if (row) {
      const y = area.h * 0.5 - (row.offsetTop + row.offsetHeight / 2);
      this.wall.classList.toggle("bl-zine-still", !animate || reducedMotion());
      this.wall.style.transform = `translate(-50%, ${y.toFixed(1)}px)`;
    }
    this.rows.forEach((r, i) => {
      r.classList.toggle("bl-zine-ahead", i > index);
      r.classList.toggle("bl-zine-now", i === index);
    });
    // Ink out a word in lines that have just been sung; going back in the song lifts it again.
    for (const [line, node] of this.inked) {
      if (line >= index) {
        node.remove();
        this.inked.delete(line);
      }
    }
    for (const [line, word] of this.plan) {
      if (line >= index || this.inked.has(line)) continue;
      const span = this.rows[line]?.children[word] as HTMLElement | undefined;
      if (!span) continue;
      const ink = el("div", "bl-zine-ink", this.wall);
      ink.style.filter = `url(#bl-zine-blot-${this.ids})`;
      const pad = span.offsetHeight * 0.18;
      ink.style.left = `${span.offsetLeft - pad}px`;
      ink.style.top = `${span.offsetTop + span.offsetHeight * 0.12}px`;
      ink.style.width = `${span.offsetWidth + pad * 2}px`;
      ink.style.height = `${span.offsetHeight * 0.78}px`;
      if (!animate || line !== from || reducedMotion()) ink.classList.add("bl-zine-still");
      this.inked.set(line, ink);
    }
  }

  private measureStamp(): { ink: number; centre: number } {
    const font = getComputedStyle(this.wrap).getPropertyValue("--bl-zine-stamp").trim() || STAMP_FONT;
    if (this.stampInk && this.stampFont === font) return this.stampInk;
    this.stampFont = font;
    const ctx = this.canvas?.getContext("2d");
    let ink = 74;
    let centre = 55;
    if (ctx) {
      ctx.font = `100px ${font}, Impact, sans-serif`;
      const m = ctx.measureText("HAPPEN");
      const fa = m.fontBoundingBoxAscent || 90;
      const fd = m.fontBoundingBoxDescent || 25;
      const baseline = (100 - (fa + fd)) / 2 + fa;
      ink = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || ink;
      centre = baseline - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    }
    this.stampInk = { ink, centre };
    return this.stampInk;
  }

  private dropStamp(): void {
    if (!this.stamp) return;
    const node = this.stamp.node;
    this.stamp = null;
    if (reducedMotion()) {
      node.remove();
      return;
    }
    node.classList.add("bl-zine-out");
    setTimeout(() => node.remove(), OUT_MS + 100);
  }

  /** The red stamp: the line in condensed capitals, every row the same width, with the star. */
  private buildStamp(index: number): Stamp {
    const line = this.lines[index]!;
    const m = this.measureStamp();
    const loud = isShouted(this.loud, index, this.cssNumber("--bl-chat-shout", 0.5));
    const alt = this.voices?.side[index] === 1;
    const random = rng(hash(`${index}:${line.text}`));
    const node = el("div", `bl-zine-stamp${loud ? " bl-zine-loud" : ""}${alt ? " bl-zine-alt" : ""}`, this.stamps);
    const tilt = `${((random() - 0.5) * 3).toFixed(2)}deg`;
    node.style.setProperty("--tilt", tilt);

    const timed = line.timing === "estimated" && this.marks.length ? snapToOnsets(line.words, this.marks) : line.words;
    const all = timed.map((w, i) => ({ text: w.text.replace(/[()]/g, "").trim().toUpperCase(), startMs: i === 0 ? line.startMs : w.startMs })).filter((w) => w.text);
    const pick = pickGlyph(
      all.map((w) => w.text),
      hash(line.text),
    );
    const groups = partitionRows(
      all.map((w) => w.text.length),
      stampRows(all.length),
    );

    const area = { w: this.stamps.clientWidth || 800, h: this.stamps.clientHeight || 450 };
    const scale = this.cssNumber("--bl-scale", 1);
    let width = Math.min(area.w * 0.86, Math.min(area.w * (loud ? 0.8 : 0.62), area.h * (loud ? 1.3 : 1.05)) * scale);
    const words: Stamp["words"] = [];
    const built = groups.map((g, r) => {
      const row = el("div", "bl-zine-srow", node);
      const txt = el("div", "bl-zine-stxt", row);
      g.forEach((wi, k) => {
        if (k) txt.append(" ");
        // The glyph sits in a gap by its word, like the poster's LET ★ IT: before the word when
        // something is to its left, otherwise just after it.
        if (wi === pick.word && k > 0) el("span", "bl-zine-gap-star", txt);
        const span = el("span", "bl-zine-sw", txt);
        span.textContent = all[wi]!.text;
        words.push({ node: span, startMs: all[wi]!.startMs });
        if (wi === pick.word && k === 0) {
          txt.append(" ");
          el("span", "bl-zine-gap-star", txt);
        }
      });
      return { row, txt, tw: Math.max(1, txt.offsetWidth) };
    });
    // Every row is stretched to the same width; tall condensed capitals.
    const heightOf = (w: number) => built.reduce((a, b) => a + (w / b.tw) * STAMP_TALL * m.ink * 1.06, 0);
    const maxH = area.h * (loud ? 0.84 : 0.7);
    if (heightOf(width) > maxH) width *= maxH / heightOf(width);
    // Single short words would turn into towers: cap how tall a row can stretch.
    const capH = area.h * 0.42;
    for (const b of built) {
      let sx = width / b.tw;
      const sy = Math.min(sx * STAMP_TALL, capH / m.ink);
      if (sy < sx * STAMP_TALL) sx = sy / STAMP_TALL;
      const h = sy * m.ink;
      b.row.style.width = `${width}px`;
      b.row.style.height = `${h}px`;
      b.txt.style.transform = `translate(-50%, -50%) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) translateY(${(50 - m.centre).toFixed(1)}px)`;
      const gap = b.txt.querySelector<HTMLElement>(".bl-zine-gap-star");
      if (gap) {
        const cx = width / 2 + (gap.offsetLeft + gap.offsetWidth / 2 - b.tw / 2) * sx;
        const star = drawGlyph(b.row, pick.glyph, h * 1.35);
        star.style.left = `${(cx - h * 0.675).toFixed(1)}px`;
        star.style.top = `${(-h * 0.175).toFixed(1)}px`;
        star.style.setProperty("--spin", `${pick.glyph === "star" || pick.glyph === "sparkle" ? -38 : -12}deg`);
        words.push({ node: star as unknown as HTMLElement, startMs: all[pick.word]?.startMs ?? line.startMs });
      }
    }
    words.sort((a, b) => a.startMs - b.startMs);
    return { index, node, words, revealed: 0 };
  }

  private active(positionMs: number): number {
    const i = findStarted(this.lines, positionMs);
    if (i < 0) return -1;
    const line = this.lines[i]!;
    if (!line.text.trim()) return -1;
    return positionMs <= line.endMs + LINGER_MS ? i : -1;
  }

  private reveal(stamp: Stamp, count: number, animate: boolean): void {
    count = Math.min(count, stamp.words.length);
    for (let i = stamp.revealed; i < count; i++) {
      const n = stamp.words[i]!.node;
      n.classList.add("bl-zine-on");
      if (!animate) n.classList.add("bl-zine-still");
    }
    stamp.revealed = Math.max(stamp.revealed, count);
  }

  update(positionMs: number): void {
    if (!this.lines.length) return;
    const area = this.area();
    const key = `${area.w}x${area.h}@${this.cssNumber("--bl-scale", 1)}`;
    // Window, text size, fonts, paper or smears changed: lay the sheet out again.
    const drawn = this.settingsKey();
    const relayout = key !== this.fitted || drawn !== this.drawnWith;
    this.drawnWith = drawn;
    if (relayout) this.buildWall();
    const started = findStarted(this.lines, positionMs);
    this.setFocus(started, !relayout);

    const index = this.active(positionMs);
    if (relayout || index !== (this.stamp?.index ?? -1)) this.matchInks();
    if (this.stamp && index === this.stamp.index && relayout) {
      const revealed = this.stamp.revealed;
      this.stamp.node.remove();
      this.stamp = this.buildStamp(index);
      this.reveal(this.stamp, revealed, false);
    }
    if (index !== (this.stamp?.index ?? -1)) {
      this.dropStamp();
      if (index >= 0) this.stamp = this.buildStamp(index);
    }
    const stamp = this.stamp;
    if (!stamp) return;
    let count = 0;
    while (count < stamp.words.length && (count === 0 || stamp.words[count]!.startMs <= positionMs)) count++;
    this.reveal(stamp, count, true);
  }

  destroy(): void {
    this.wrap.remove();
  }
}
