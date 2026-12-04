import { singerSides } from "../lyrics/genius";
import { findStarted, type Line, type SyncedLyrics } from "../lyrics/model";
import { isShouted, scoreLoudness, type LoudScores, type LoudSegment } from "../timing/loudness";
import { onsets, snapToOnsets } from "../timing/onsets";
import { BRIGHT_INKS, hsv, hsvHex, hueGap, nearest, STRONG_INKS } from "./inks";
import { el, hash, reducedMotion, rng, type Renderer } from "./types";

const LINGER_MS = 2600;
const OUT_MS = 650;
const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_ROWS = 7;
const MAX_CROPS = 5;
/** How a line can leave in "mix" mode: fade, float up, drop, fly apart, or stay as a faint echo. */
const RISO_EXITS = ["fade", "lift", "sink", "scatter", "ghost"] as const;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const hits = (a: Rect, b: Rect, pad: number) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;

const bare = (t: string) => t.replace(/[^\p{L}\p{N}']/gu, "");

/** True when a convex quad (corners in order) and a rect, grown by `pad`, overlap. */
export function quadHitsRect(q: Array<[number, number]>, r: Rect, pad = 0): boolean {
  const rect: Array<[number, number]> = [
    [r.x - pad, r.y - pad],
    [r.x + r.w + pad, r.y - pad],
    [r.x + r.w + pad, r.y + r.h + pad],
    [r.x - pad, r.y + r.h + pad],
  ];
  for (const shape of [q, rect]) {
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = shape[i]!;
      const [bx, by] = shape[(i + 1) % 4]!;
      const nx = by - ay;
      const ny = ax - bx;
      const span = (pts: Array<[number, number]>) => {
        const d = pts.map(([x, y]) => x * nx + y * ny);
        return [Math.min(...d), Math.max(...d)] as const;
      };
      const [a0, a1] = span(q);
      const [b0, b1] = span(rect);
      if (a1 < b0 || b1 < a0) return false;
    }
  }
  return true;
}

/**
 * The hero word: the one set huge in script. The longest real word, later ones winning ties (the
 * payoff of a line tends to come last); bracketed ad-libs only if there is nothing else.
 */
export function heroIndex(words: string[]): number {
  let best = -1;
  let bestLen = 0;
  const pick = (adlibs: boolean) => {
    words.forEach((w, i) => {
      if (/[()]/.test(w) !== adlibs) return;
      const n = bare(w).length;
      if (n > 0 && n >= bestLen) {
        best = i;
        bestLen = n;
      }
    });
  };
  pick(false);
  if (best < 0) pick(true);
  return best;
}

/**
 * Splits the words either side of the hero into short scattered phrases of one to a few words,
 * like "came / a time / when every". Phrases grow until the whole line fits in `maxRows` rows.
 */
export function phrases(words: string[], hero: number, maxRows = MAX_ROWS): { above: number[][]; below: number[][] } {
  const chunk = (from: number, to: number, limit: number): number[][] => {
    const out: number[][] = [];
    let cur: number[] = [];
    let chars = 0;
    for (let i = from; i < to; i++) {
      const n = bare(words[i]!).length || 1;
      if (cur.length && chars + n > limit) {
        out.push(cur);
        cur = [];
        chars = 0;
      }
      cur.push(i);
      chars += n + 1;
    }
    if (cur.length) out.push(cur);
    return out;
  };
  const end = words.length;
  for (let limit = 13; ; limit += 3) {
    const above = chunk(0, Math.max(0, hero), limit);
    const below = chunk(hero + 1, end, limit);
    if (above.length + below.length <= maxRows || limit > 200) return { above, below };
  }
}

export interface RisoInks {
  paper: string;
  ink: string;
  pop: string;
  light: boolean;
}

/**
 * Paper and inks for a sheet. "album": deep paper tinted by one album colour and a bright riso ink
 * matching the other, so every cover gets its own print. "plum": the poster's red on plum.
 * "cream": strong inks on off-white. Grey covers fall back to red on plum.
 */
export function risoInks(primary: string, secondary: string, paper: "album" | "plum" | "cream" | "custom", custom?: { paper: string; ink: string; pop: string }): RisoInks {
  if (paper === "custom" && custom) {
    const p = hsv(custom.paper);
    return { paper: custom.paper.trim(), ink: custom.ink.trim(), pop: custom.pop.trim(), light: !!p && p.v > 0.6 && p.s < 0.5 };
  }
  const a = hsv(primary);
  const b = hsv(secondary) ?? a;
  if (paper === "cream") {
    const ink = a && a.s > 0.15 ? nearest(STRONG_INKS, a.h) : STRONG_INKS[0];
    return {
      paper: "#efe7d4",
      ink: ink.ink,
      pop: nearest(STRONG_INKS, ink.hue - 40, ink).ink,
      light: true,
    };
  }
  if (paper === "plum" || !a || a.s < 0.15) return { paper: "#2b1734", ink: "#ff4a33", pop: "#ff4fb3", light: false };
  const ink = nearest(BRIGHT_INKS, a.h);
  // Paper: the other album colour, pushed very deep; if it sits too close to the ink, swing it away.
  const ph = b && b.s > 0.15 && hueGap(b.h, ink.hue) > 45 ? b.h : (ink.hue + 200) % 360;
  // The misregistered second drum sits next door on the wheel (red with pink), like real riso pairs.
  return {
    paper: hsvHex(ph, 0.62, 0.17),
    ink: ink.ink,
    pop: nearest(BRIGHT_INKS, ink.hue - 40, ink).ink,
    light: false,
  };
}

interface Piece {
  index: number;
  node: HTMLElement;
  words: Array<{ node: Element; startMs: number }>;
  revealed: number;
}

/**
 * Riso: a two-colour risograph poster. Deep plum paper, red-orange ink. The line's big word is
 * written huge in script; the rest is scattered around it in small lowercase phrases, with
 * halftone crops of the album art in the gaps and a shooting star falling towards the big word.
 * Shouted lines print bigger and misregistered; a duet's second singer prints in yellow.
 */
export class RisoRenderer implements Renderer {
  private readonly wrap: HTMLElement;
  private readonly page: HTMLElement;
  private lines: Line[] = [];
  private marks: number[] = [];
  private segments: LoudSegment[] = [];
  private loud: LoudScores = { score: [], rank: [] };
  private voices: ReturnType<typeof singerSides> = null;
  private piece: Piece | null = null;
  private art: string | null = null;
  private fitted = "";
  private ghost: HTMLElement | null = null;
  private inkKey = "";
  private drawnWith = "";
  private readonly canvas = typeof document !== "undefined" ? document.createElement("canvas") : null;

  constructor(root: HTMLElement) {
    this.wrap = el("div", "bl-riso", root);
    el("div", "bl-riso-paper", this.wrap);
    // With an art backdrop picked, the cover is printed big and faint across the paper.
    el("div", "bl-riso-img", el("div", "bl-riso-print", this.wrap));
    this.page = el("div", "bl-riso-page", this.wrap);
    el("div", "bl-riso-sig", this.wrap).textContent = "bountiful lyrics";
    el("div", "bl-riso-grain", this.wrap);
    void Promise.all([document.fonts?.load(`100px "BL Yellowtail"`), document.fonts?.load(`700 20px "BL Jakarta"`)]).then(() => {
      this.fitted = "";
    });
  }

  setLyrics(lyrics: SyncedLyrics): void {
    this.lines = lyrics.lines;
    this.loud = scoreLoudness(this.lines, this.segments);
    this.voices = null;
    this.drop();
    this.clearGhost();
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

  setArt(url: string | null): void {
    this.art = url;
    const art = url ? `url(${JSON.stringify(url)})` : "";
    this.wrap.style.setProperty("--riso-art", art || "none");
    this.wrap.dataset.art = url ? "1" : "0";
  }

  /** Mixes paper and inks from the album colours and the Paper setting. */
  private matchInks(): void {
    const css = getComputedStyle(this.wrap);
    const mode = (this.wrap.closest<HTMLElement>(".bl-stage")?.dataset.risoPaper ?? "plum") as "album" | "plum" | "cream" | "custom";
    const custom = { paper: css.getPropertyValue("--bl-riso-paper"), ink: css.getPropertyValue("--bl-riso-ink"), pop: css.getPropertyValue("--bl-riso-pop") };
    const key = `${mode}|${css.getPropertyValue("--bl-album-a")}|${css.getPropertyValue("--bl-album-b")}|${custom.paper}|${custom.ink}|${custom.pop}`;
    if (key === this.inkKey) return;
    this.inkKey = key;
    const inks = risoInks(css.getPropertyValue("--bl-album-a"), css.getPropertyValue("--bl-album-b"), mode, custom);
    this.wrap.style.setProperty("--r-paper", inks.paper);
    this.wrap.style.setProperty("--r-ink", inks.ink);
    this.wrap.style.setProperty("--r-pop", inks.pop);
    this.wrap.dataset.light = inks.light ? "1" : "0";
  }

  /** A Riso on/off setting from the stage; on unless switched off. */
  private stageFlag(name: "risoPhotos" | "risoStar"): boolean {
    return this.wrap.closest<HTMLElement>(".bl-stage")?.dataset[name] !== "0";
  }

  /** Everything that changes how a sheet is drawn, so a settings change redraws the current line. */
  private settingsKey(): string {
    const d = this.wrap.closest<HTMLElement>(".bl-stage")?.dataset;
    const css = getComputedStyle(this.wrap);
    return `${d?.risoPaper}|${d?.risoPhotos}|${d?.risoStar}|${css.getPropertyValue("--bl-riso-paper")}|${css.getPropertyValue("--bl-riso-ink")}|${css.getPropertyValue("--bl-riso-pop")}|${css.getPropertyValue("--bl-font")}|${css.getPropertyValue("--bl-riso-script")}`;
  }

  /**
   * Ink height of a word as a share of its font size, and how far the ink's middle sits from the
   * middle of its line box (also as a share), measured from the font actually in use.
   */
  private inkOf(node: HTMLElement): { h: number; off: number } {
    const ctx = this.canvas?.getContext("2d");
    const text = node.textContent ?? "";
    if (!ctx || !text) return { h: 0.78, off: 0.06 };
    ctx.font = `100px ${getComputedStyle(node).fontFamily}`;
    const m = ctx.measureText(text);
    const fa = m.fontBoundingBoxAscent || 90;
    const fd = m.fontBoundingBoxDescent || 25;
    const baseline = (100 - (fa + fd)) / 2 + fa;
    const top = baseline - (m.actualBoundingBoxAscent || 70);
    const bottom = baseline + (m.actualBoundingBoxDescent || 8);
    return { h: Math.max(0.5, (bottom - top) / 100), off: ((top + bottom) / 2 - 50) / 100 };
  }

  private cssNumber(name: string, fallback: number): number {
    const v = Number.parseFloat(getComputedStyle(this.wrap).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  }

  private area(): { w: number; h: number } {
    return {
      w: this.page.clientWidth || 800,
      h: this.page.clientHeight || 450,
    };
  }

  private drop(keep = false): void {
    if (!this.piece) return;
    const node = this.piece.node;
    const index = this.piece.index;
    this.piece = null;
    if (reducedMotion()) {
      node.remove();
      return;
    }
    // "fade": the original swap. "mix": each line leaves its own way, picked by the line.
    const mode = this.wrap.closest<HTMLElement>(".bl-stage")?.dataset.risoSwitch ?? "fade";
    const exit = !keep || mode !== "mix" ? "fade" : RISO_EXITS[hash(`${index}:${node.textContent ?? ""}`) % RISO_EXITS.length]!;
    if (exit !== "ghost") {
      this.clearGhost();
      if (exit === "scatter") {
        // Every piece drifts off on its own, outwards from the middle.
        const random = rng(index + 7);
        const box = node.getBoundingClientRect();
        for (const child of node.children as HTMLCollectionOf<HTMLElement>) {
          const r = child.getBoundingClientRect();
          const dx = r.left + r.width / 2 - (box.left + box.width / 2);
          const dy = r.top + r.height / 2 - (box.top + box.height / 2);
          child.style.setProperty("--sx", `${(dx * 0.25 + (random() - 0.5) * 60).toFixed(0)}px`);
          child.style.setProperty("--sy", `${(dy * 0.25 + (random() - 0.3) * 50).toFixed(0)}px`);
          child.style.setProperty("--sr", `${((random() - 0.5) * 14).toFixed(1)}deg`);
        }
      }
      node.classList.add(exit === "fade" ? "bl-riso-out" : `bl-riso-out-${exit}`);
      setTimeout(() => node.remove(), OUT_MS + 300);
      return;
    }
    // The line just sung stays on the sheet as a faint, off-register print under the next one,
    // like a second pass through the riso drum. Only the last one stays.
    this.ghost?.remove();
    this.ghost = node;
    node.classList.add("bl-riso-ghost");
  }

  private clearGhost(): void {
    this.ghost?.remove();
    this.ghost = null;
  }

  /** Lays one line out as a poster: script hero, scattered phrases, art crops, a falling star. */
  private build(index: number): Piece {
    const line = this.lines[index]!;
    const area = this.area();
    const scale = this.cssNumber("--bl-scale", 1);
    const loud = isShouted(this.loud, index, this.cssNumber("--bl-chat-shout", 0.5));
    const alt = this.voices?.side[index] === 1;
    const random = rng(hash(`${index}:${line.text}`));
    const node = el("div", `bl-riso-sheet${loud ? " bl-riso-loud" : ""}${alt ? " bl-riso-alt" : ""}`, this.page);

    const timed = line.timing === "estimated" && this.marks.length ? snapToOnsets(line.words, this.marks) : line.words;
    const all = timed
      .map((w, i) => ({
        raw: w.text,
        text: w.text.replace(/[()]/g, "").trim().toLowerCase(),
        startMs: i === 0 ? line.startMs : w.startMs,
      }))
      .filter((w) => w.text);
    const raws = all.map((w) => w.raw);
    const hero = heroIndex(raws);
    const { above, below } = phrases(raws, hero);

    // The poster column: never wider than a tall-ish sheet, so the scatter stays together.
    const cw = Math.min(area.w * 0.92, area.h * 1.55);
    const x0 = (area.w - cw) / 2;
    const rowsN = above.length + below.length;
    // The big word's band: a third of the page with small words around it, a bit under half alone.
    const heroH = area.h * (rowsN ? (loud ? 0.36 : 0.3) : loud ? 0.54 : 0.46) * scale;
    const avail = area.h * 0.9 - heroH * 1.15;
    const rh = Math.min(rowsN ? avail / rowsN : 0, area.h * 0.15 * scale);
    const fs = Math.max(12, rh * 0.6);
    const words: Piece["words"] = [];

    // Hero: measure at 100px, then size it to fit the column and its band.
    const heroWrap = el("div", "bl-riso-hero", node);
    const heroText = el("span", "bl-riso-script", heroWrap);
    heroText.textContent = hero >= 0 ? all[hero]!.text : "";
    heroText.style.fontSize = "100px";
    const hw100 = Math.max(1, heroText.offsetWidth);
    // Measure the word's real ink, so tall scripts (Gurmukhi, Devanagari...) or another font get
    // the room they need instead of overlapping the small words.
    const ink = this.inkOf(heroText);
    // Never more than about three and a half times the small words.
    // Size on a full letter height, so words without tall letters ("too", "oh") aren't blown up
    // to fill the band; the real ink still decides placement.
    const sizeInk = Math.max(ink.h, 0.74);
    let heroFs = Math.min((heroH * 0.9) / sizeInk, ((cw * 0.9) / hw100) * 100, rowsN ? fs * 3.4 : Infinity);
    let heroW = (hw100 * heroFs) / 100;
    let heroBox = heroFs * ink.h;
    // Long words tilt less; the room the raised end needs is kept free above the band.
    const tilt = Math.min(3 + random() * 5, (Math.asin(Math.min(1, (heroBox * 0.28) / Math.max(1, heroW))) * 180) / Math.PI);
    const sinT = Math.sin((tilt * Math.PI) / 180);
    const cosT = Math.cos((tilt * Math.PI) / 180);
    const rise = heroW * sinT;
    const gapY = rh * 0.12;

    // Rows top to bottom; the block is centred, the hero sits in its own band.
    const total = rowsN * rh + heroBox + rise + gapY * 2;
    let y = (area.h - total) / 2 + area.h * 0.01;
    const taken: Rect[] = [];
    const free: Array<{ rect: Rect; side: -1 | 1 }> = [];
    const inks: Rect[] = [];
    let side: -1 | 1 = random() < 0.5 ? -1 : 1;
    const placeRow = (group: number[]) => {
      const row = el("div", "bl-riso-row", node);
      row.style.fontSize = `${fs}px`;
      group.forEach((wi, k) => {
        if (k) row.append(" ");
        const span = el("span", "bl-riso-w", row);
        span.textContent = all[wi]!.text;
        words.push({ node: span, startMs: all[wi]!.startMs });
      });
      let pw = row.offsetWidth;
      let rowFs = fs;
      if (pw > cw * 0.66) {
        rowFs = (fs * cw * 0.66) / pw;
        row.style.fontSize = `${rowFs}px`;
        pw = cw * 0.66;
      }
      // Staircase: rows swing left and right, never quite to the edge.
      const lo = side < 0 ? 0.02 : 0.34;
      const hi = side < 0 ? 0.24 : 0.6;
      const x = Math.min(x0 + cw * (lo + random() * (hi - lo)), x0 + cw - pw);
      row.style.left = `${x.toFixed(1)}px`;
      row.style.top = `${y.toFixed(1)}px`;
      row.style.lineHeight = `${rh}px`;
      taken.push({ x, y, w: pw, h: rh });
      // Where the letters actually are (tall scripts reach a little further), for the overlap check.
      inks.push({ x, y: y + rh / 2 - rowFs * 0.62, w: pw, h: rowFs * 1.24 });
      side = side < 0 ? 1 : -1;
      y += rh;
    };
    for (const g of above) placeRow(g);
    y += gapY + rise;
    const heroMid = y + heroBox / 2;
    const heroAt = words.length;
    y += heroBox + gapY;
    for (const g of below) placeRow(g);

    // Centre the word, then make sure its tilted ink clears every small word; shrink it until it does.
    const centreX = x0 + cw / 2 + (random() - 0.5) * Math.max(0, cw - heroW) * 0.5;
    let heroX = centreX - heroW / 2;
    const quad = () => {
      const ox = heroX;
      const oy = heroMid - ink.off * heroFs;
      const pts: Array<[number, number]> = [
        [heroX, heroMid - heroBox / 2],
        [heroX + heroW, heroMid - heroBox / 2],
        [heroX + heroW, heroMid + heroBox / 2],
        [heroX, heroMid + heroBox / 2],
      ];
      // rotate(-tilt) about the wrap's left middle, as the CSS does.
      return pts.map(([px, py]): [number, number] => [ox + (px - ox) * cosT + (py - oy) * sinT, oy - (px - ox) * sinT + (py - oy) * cosT]);
    };
    for (let k = 0; k < 10 && inks.some((r) => quadHitsRect(quad(), r, fs * 0.15)); k++) {
      heroFs *= 0.9;
      heroW = (hw100 * heroFs) / 100;
      heroBox = heroFs * ink.h;
      heroX = centreX - heroW / 2;
    }
    heroText.style.fontSize = `${heroFs}px`;
    heroWrap.style.left = `${heroX.toFixed(1)}px`;
    heroWrap.style.top = `${(heroMid - ink.off * heroFs).toFixed(1)}px`;
    heroWrap.style.setProperty("--tilt", `${(-tilt).toFixed(1)}deg`);
    const hq = quad();
    const hx = hq.map((q) => q[0]);
    const hy = hq.map((q) => q[1]);
    const heroRect = { x: Math.min(...hx), y: Math.min(...hy), w: Math.max(...hx) - Math.min(...hx), h: Math.max(...hy) - Math.min(...hy) };
    taken.push(heroRect);
    void free;
    if (hero >= 0) words.splice(heroAt, 0, { node: heroWrap, startMs: all[hero]!.startMs });

    // Halftone crops of the album art in the gaps, never over the words.
    const gap = Math.max(8, fs * 0.35);
    const crops: Rect[] = [];
    // Look for open paper anywhere on the page: bigger crops first, smaller if nothing fits.
    const want = this.stageFlag("risoPhotos") ? Math.min(MAX_CROPS, 3 + Math.floor(random() * 3)) : 0;
    for (let tries = 0; tries < 260 && crops.length < want; tries++) {
      const shrink = 1 - Math.min(0.55, tries / 300);
      const w = area.w * (0.12 + random() * 0.14) * shrink;
      const h = area.h * (0.16 + random() * 0.22) * shrink;
      const r = {
        x: area.w * 0.03 + random() * (area.w * 0.94 - w),
        y: area.h * 0.04 + random() * (area.h * 0.88 - h),
        w,
        h,
      };
      if (taken.some((t) => hits(t, r, gap)) || crops.some((c) => hits(c, r, gap * 2))) continue;
      crops.push(r);
    }
    void free;
    crops.forEach((r, i) => {
      const crop = el("div", "bl-riso-crop", node);
      crop.style.cssText += `left:${r.x.toFixed(1)}px;top:${r.y.toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px;--d:${(i * 0.12).toFixed(2)}s`;
      const img = el("div", "bl-riso-img", crop);
      // A tight, random corner of the artwork: zoomed in, so it reads as texture.
      img.style.backgroundSize = `${(280 + random() * 360).toFixed(0)}%`;
      img.style.backgroundPosition = `${(random() * 100).toFixed(0)}% ${(random() * 100).toFixed(0)}%`;
      img.style.transform = random() < 0.4 ? "scaleX(-1)" : "";
      el("div", "bl-riso-dots", crop);
      // Crops land through the line, one with each stretch of words, not all at once.
      const at = all[Math.min(all.length - 1, Math.floor(((i + 0.5) / crops.length) * all.length))];
      words.push({ node: crop, startMs: at?.startMs ?? line.startMs });
    });

    // A shooting star drawn down towards the hero, ending in a little burst.
    if (hero >= 0 && this.stageFlag("risoStar")) {
      // Land on the top of the tilted script. Try spots along the word (right half first, then the
      // tip, then the left), and launch points around each; keep the first path that misses the
      // words and the crops.
      const others = taken.filter((t) => t !== heroRect).concat(crops);
      const sin = Math.sin((tilt * Math.PI) / 180);
      const top = (f: number) => ({
        x: heroX + heroW * f,
        y: heroMid - heroBox * 0.42 - heroW * f * sin,
      });
      let start: { x: number; y: number } | null = null;
      let end = top(0.7);
      for (const f of [0.55 + random() * 0.3, 0.95, 0.4, 0.2, 0.75]) {
        if (start) break;
        end = top(f);
        if (others.some((o) => end.x > o.x - 4 && end.x < o.x + o.w + 4 && end.y > o.y - 4 && end.y < o.y + o.h + 4)) continue;
        for (let k = 0; k < 40 && !start; k++) {
          // Early tries fall steeply from above; later ones swoop in from further out to the side.
          const wide = k / 40;
          const s = {
            x: end.x + (k % 2 ? 1 : -1) * cw * (0.08 + wide * 0.4 + random() * 0.12),
            y: Math.max(area.h * 0.03, end.y - area.h * (0.3 - wide * 0.22 + random() * 0.1)),
          };
          if (s.x < area.w * 0.02 || s.x > area.w * 0.98) continue;
          if (Math.hypot(end.x - s.x, end.y - s.y) < area.h * 0.16) continue;
          const cx = (s.x + end.x) / 2 + (end.y - s.y) * 0.18 * (s.x < end.x ? 1 : -1);
          const cy = (s.y + end.y) / 2;
          let clear = true;
          for (let t = 0; t <= 0.92 && clear; t += 0.04) {
            const px = (1 - t) * (1 - t) * s.x + 2 * (1 - t) * t * cx + t * t * end.x;
            const py = (1 - t) * (1 - t) * s.y + 2 * (1 - t) * t * cy + t * t * end.y;
            if (others.some((o) => px > o.x - 6 && px < o.x + o.w + 6 && py > o.y - 6 && py < o.y + o.h + 6)) clear = false;
          }
          if (clear) start = s;
        }
      }
      if (start) {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("class", "bl-riso-comet");
        svg.setAttribute("width", String(Math.ceil(area.w)));
        svg.setAttribute("height", String(Math.ceil(area.h)));
        const mx = (start.x + end.x) / 2 + (end.y - start.y) * 0.18 * (start.x < end.x ? 1 : -1);
        const my = (start.y + end.y) / 2;
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", `M${start.x.toFixed(1)} ${start.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`);
        path.setAttribute("pathLength", "1");
        path.setAttribute("stroke-width", (area.h * 0.0055).toFixed(2));
        svg.appendChild(path);
        const burst = document.createElementNS(SVG_NS, "g");
        burst.setAttribute("class", "bl-riso-burst");
        burst.setAttribute("transform", `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)})`);
        const r = area.h * 0.03;
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2 + random() * 0.3;
          const len = r * (0.55 + random() * 0.6);
          const ray = document.createElementNS(SVG_NS, "line");
          ray.setAttribute("x1", (Math.cos(a) * r * 0.25).toFixed(1));
          ray.setAttribute("y1", (Math.sin(a) * r * 0.25).toFixed(1));
          ray.setAttribute("x2", (Math.cos(a) * len).toFixed(1));
          ray.setAttribute("y2", (Math.sin(a) * len).toFixed(1));
          ray.setAttribute("stroke-width", (area.h * 0.0035).toFixed(2));
          burst.appendChild(ray);
        }
        const dot = document.createElementNS(SVG_NS, "circle");
        dot.setAttribute("r", (r * 0.28).toFixed(1));
        burst.appendChild(dot);
        svg.appendChild(burst);
        node.prepend(svg);
        // The star falls as the hero word is sung.
        words.push({ node: svg, startMs: all[hero]!.startMs });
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

  /** How many of a sheet's pieces are due by `positionMs`; the first always shows. */
  private sungCount(piece: Piece, positionMs: number): number {
    let count = 0;
    while (count < piece.words.length && (count === 0 || piece.words[count]!.startMs <= positionMs)) count++;
    return count;
  }

  private reveal(piece: Piece, count: number, animate: boolean): void {
    // A redrawn sheet can hold fewer pieces (fewer crops fit): never read past the end.
    count = Math.min(count, piece.words.length);
    for (let i = piece.revealed; i < count; i++) {
      const n = piece.words[i]!.node;
      n.classList.add("bl-riso-on");
      if (!animate) n.classList.add("bl-riso-still");
    }
    piece.revealed = Math.max(piece.revealed, count);
  }

  update(positionMs: number): void {
    if (!this.lines.length) return;
    const area = this.area();
    const key = `${area.w}x${area.h}@${this.cssNumber("--bl-scale", 1)}`;
    // Window, text size, font, paper or photo/star settings changed: redraw the current line.
    const drawn = this.settingsKey();
    const relayout = key !== this.fitted || drawn !== this.drawnWith;
    this.fitted = key;
    this.drawnWith = drawn;
    const index = this.active(positionMs);
    if (this.piece && relayout && index === this.piece.index) {
      this.piece.node.remove();
      this.piece = this.build(index);
      this.piece.node.classList.add("bl-riso-settled");
      // Show what has already been sung by time, since the new layout may order pieces differently.
      this.reveal(this.piece, this.sungCount(this.piece, positionMs), false);
    }
    if (relayout || index !== (this.piece?.index ?? -1)) this.matchInks();
    if (index !== (this.piece?.index ?? -1)) {
      this.drop(true);
      if (index >= 0) this.piece = this.build(index);
    }
    const piece = this.piece;
    if (!piece) return;
    this.reveal(piece, this.sungCount(piece, positionMs), true);
  }

  destroy(): void {
    this.wrap.remove();
  }
}
