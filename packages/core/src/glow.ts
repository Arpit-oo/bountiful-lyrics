import { mix } from "./color";
import type { Settings } from "./settings";
import { el, reducedMotion } from "./styles/types";

const FADE_MS = 6000;
const BREATHE_MS = 3600;
const BEAT_MS = 280;
const SPOT_MS = [27000, 35000];
/** Which edges light on successive beats: the light walks around the frame like the reference. */
const EDGE_ORDER: Array<Array<"top" | "right" | "bottom" | "left">> = [["bottom", "right"], ["right"], ["top", "right"], ["top"], ["left", "top"], ["left"], ["bottom", "left"], ["bottom"]];
const SWEEP_MS = 620;
const FLASH_MS = 560;
/** Without beat data, still pulse gently at a calm tempo. */
const FALLBACK_BEAT_MS = 1400;
/** Orbit: resting drift in degrees per second (one lap in ~16 s); the echo turns the other way. */
const ORBIT_DRIFT = 22.5;
const ORBIT_ECHO_DRIFT = -13;
/** Degrees a beat throws the arc forward on top of the drift, spread over the kick's decay. */
const ORBIT_KICK = 34;
const ORBIT_DOWN_KICK = 78;
/** Seconds for the kick's extra speed and the beat flare to fade (time constants). */
const ORBIT_KICK_TAU = 0.32;
const ORBIT_FLARE_TAU = 0.42;
/** Slow breath under everything, seconds per cycle. */
const ORBIT_BREATH_S = 7.5;
/** Where the arc's bright leading edge sits inside its conic gradient. */
const ORBIT_HEAD_DEG = 172;

/**
 * Screen-edge light. Three stacked layers (crisp line, tight bloom, wide haze) give the edge a
 * real light falloff, and two soft hotspots travel around the frame so the light feels alive.
 * All motion is opacity or transform on pre-rendered layers, so the compositor does the work.
 */
export class Glow {
  readonly el: HTMLElement;
  private readonly layerA: HTMLElement;
  private readonly layerB: HTMLElement;
  private readonly spots: HTMLElement[];
  private readonly edges: Record<"top" | "right" | "bottom" | "left", { el: HTMLElement; line: HTMLElement; comet: HTMLElement }>;
  private beatCount = 0;
  private readonly orbit: { rings: HTMLElement[]; main: HTMLElement[]; echo: HTMLElement[]; wide: HTMLElement[]; head: HTMLElement; spill: HTMLElement };
  private orbitAngle = 0;
  private echoAngle = 0;
  /** Extra speed from beats (deg/s) for the main and echo arcs, and the beat flare (0..1). */
  private kick = 0;
  private echoKick = 0;
  private flare = 0;
  private orbitFrame = 0;
  private orbitLast = 0;
  private orbitClock = 0;
  /** Called on every beat pulse (true on the downbeat). */
  onBeat: ((strong: boolean) => void) | null = null;
  private lastFallback = 0;
  private beats: number[] = [];
  private beatCursor = 0;
  private lastPosition = 0;
  private mode: Settings["glowAnimation"] = "none";
  private running: Animation[] = [];
  private spotRuns: Animation[] = [];
  private size = { w: 0, h: 0 };
  private readonly resize: ResizeObserver;

  constructor(parent: HTMLElement) {
    this.el = el("div", "bl-glow", parent);
    this.spots = [el("div", "bl-glow-spot", this.el), el("div", "bl-glow-spot bl-glow-spot-b", this.el)];
    this.layerA = this.makeLayer();
    this.layerB = this.makeLayer();
    const edge = (side: "top" | "right" | "bottom" | "left") => {
      const holder = el("div", `bl-edge bl-edge-${side}`, this.el);
      return { el: holder, line: el("div", "bl-edge-line", holder), comet: el("div", "bl-edge-comet", holder) };
    };
    this.edges = { top: edge("top"), right: edge("right"), bottom: edge("bottom"), left: edge("left") };
    // Orbit: a lit arc that drifts around the frame and surges forward on each beat, with a
    // fainter echo arc turning the other way. Three bands (soft inward haze, bloom, crisp edge)
    // share each arc's rotation, and a soft lantern rides the arc's head and lights the screen.
    this.orbit = { rings: [], main: [], echo: [], wide: [], spill: el("div", "bl-orbit-spill", this.el), head: el("div", "bl-orbit-head", this.el) };
    for (const cls of ["bl-orbit bl-orbit-haze", "bl-orbit bl-orbit-bloom", "bl-orbit"]) {
      const ring = el("div", cls, this.el);
      this.orbit.rings.push(ring);
      const echo = el("div", "bl-orbit-rot", ring);
      el("div", "bl-orbit-spin bl-orbit-echo", echo);
      this.orbit.echo.push(echo);
      const main = el("div", "bl-orbit-rot", ring);
      el("div", "bl-orbit-spin", main);
      this.orbit.wide.push(el("div", "bl-orbit-spin bl-orbit-wide", main));
      this.orbit.main.push(main);
    }
    this.resize = new ResizeObserver(() => this.runSpots());
    this.resize.observe(this.el);
  }

  private makeLayer(): HTMLElement {
    const layer = el("div", "bl-glow-layer", this.el);
    el("div", "bl-glow-haze", layer);
    el("div", "bl-glow-bloom", layer);
    el("div", "bl-glow-ring", layer);
    return layer;
  }

  setBeats(beatsMs: number[]): void {
    this.beats = beatsMs;
    this.beatCursor = 0;
  }

  apply(settings: Settings, primary: string, secondary: string): void {
    const a = settings.glowOverride ? settings.glowPrimary : primary;
    const b = settings.glowColors === 1 ? a : settings.glowOverride ? settings.glowSecondary : secondary;
    this.el.hidden = !settings.glowEnabled;
    this.el.style.setProperty("--bl-glow-w", `${settings.glowThickness}px`);
    this.el.style.setProperty("--bl-glow-blur", `${settings.glowStrength}px`);
    this.el.style.setProperty("--bl-glow-a", a);
    this.el.style.setProperty("--bl-glow-b", b);
    this.el.style.setProperty("--bl-glow-light", settings.glowLightAuto ? mix(a, "#ffffff", 0.5) : settings.glowLight);
    this.layerA.style.setProperty("--bl-g1", a);
    this.layerA.style.setProperty("--bl-g2", b);
    this.layerB.style.setProperty("--bl-g1", b);
    this.layerB.style.setProperty("--bl-g2", a);
    const nextMode = reducedMotion() ? "none" : settings.glowAnimation;
    if (nextMode !== this.mode || this.running.length === 0) this.startMode(nextMode);
  }

  /** Hotspots ride the perimeter. Keyframes are in pixels, so they are rebuilt on resize. */
  private runSpots(): void {
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;
    if (w === 0 || h === 0 || (w === this.size.w && h === this.size.h)) return;
    this.size = { w, h };
    this.spotRuns.forEach((a) => a.cancel());
    this.spotRuns = [];
    const s = Math.min(w, h) * 0.46;
    this.spots.forEach((spot) => {
      spot.style.width = spot.style.height = `${s}px`;
    });
    if (reducedMotion() || this.mode === "none") {
      this.spots[0]!.style.transform = `translate(${w * 0.2 - s / 2}px, ${-s / 2}px)`;
      this.spots[1]!.style.transform = `translate(${w * 0.8 - s / 2}px, ${h - s / 2}px)`;
      return;
    }
    const p = 2 * (w + h);
    const at = (x: number, y: number, offset: number) => ({ transform: `translate(${x - s / 2}px, ${y - s / 2}px)`, offset });
    const frames = [at(0, 0, 0), at(w, 0, w / p), at(w, h, (w + h) / p), at(0, h, (2 * w + h) / p), at(0, 0, 1)];
    this.spots.forEach((spot, i) => {
      const duration = SPOT_MS[i]!;
      const run = spot.animate(frames, { duration, iterations: Infinity, easing: "linear", direction: i === 1 ? "reverse" : "normal" });
      run.currentTime = i * duration * 0.5;
      this.spotRuns.push(run);
    });
  }

  private startMode(mode: Settings["glowAnimation"]): void {
    this.running.forEach((a) => a.cancel());
    this.running = [];
    this.mode = mode;
    // Music Sync uses travelling edge light over a dim frame; other modes use the full ring.
    this.el.dataset.mode = mode;
    // Music Sync and Orbit keep the full ring dim so the moving light stands out.
    this.layerA.style.opacity = mode === "music" ? "0.24" : mode === "orbit" ? "0.16" : "1";
    this.layerB.style.opacity = "0";
    this.size = { w: 0, h: 0 };
    this.runSpots();
    this.stopOrbit();
    if (mode === "orbit") this.startOrbit();
    if (mode === "idle") {
      this.layerB.style.opacity = "";
      this.running.push(this.layerB.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }));
    } else if (mode === "default") {
      this.layerA.style.opacity = "";
      this.running.push(this.layerA.animate([{ opacity: 0.68 }, { opacity: 1 }], { duration: BREATHE_MS, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }));
    }
  }

  /** Only Music Sync needs per-frame time. Falls back to Idle when a track has no beats. */
  update(positionMs: number): void {
    if (this.mode !== "music" && this.mode !== "orbit") return;
    if (this.beats.length === 0) {
      const now = performance.now();
      if (now - this.lastFallback > FALLBACK_BEAT_MS) {
        this.lastFallback = now;
        this.beat(false);
      }
      return;
    }
    if (positionMs < this.lastPosition - 500) this.beatCursor = 0;
    this.lastPosition = positionMs;
    while (this.beatCursor < this.beats.length && this.beats[this.beatCursor]! < positionMs - 80) this.beatCursor++;
    const beat = this.beats[this.beatCursor];
    if (beat !== undefined && Math.abs(beat - positionMs) <= 40) {
      this.beatCursor++;
      this.beat(true);
    }
  }

  private beat(strong: boolean): void {
    if (this.mode === "orbit") {
      const n = this.beatCount++;
      const down = strong && n % 4 === 0;
      this.onBeat?.(down);
      // Throw the arc forward: extra speed that decays, so it travels about KICK degrees further.
      const kick = down ? ORBIT_DOWN_KICK : ORBIT_KICK;
      this.kick += kick / ORBIT_KICK_TAU;
      this.echoKick -= (kick * 0.45) / ORBIT_KICK_TAU;
      this.flare = Math.min(1, this.flare + (down ? 1 : 0.6));
    } else {
      this.pulse(strong);
    }
  }

  private startOrbit(): void {
    this.orbitAngle = 0;
    this.echoAngle = 200;
    this.kick = this.echoKick = this.flare = 0;
    this.orbitLast = performance.now();
    this.orbitClock = 0;
    this.drawOrbit();
    if (reducedMotion()) return;
    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - this.orbitLast) / 1000));
      this.orbitLast = now;
      this.orbitClock += dt;
      this.orbitAngle = (this.orbitAngle + (ORBIT_DRIFT + this.kick) * dt) % 360;
      this.echoAngle = (this.echoAngle + (ORBIT_ECHO_DRIFT + this.echoKick) * dt + 360) % 360;
      const decay = Math.exp(-dt / ORBIT_KICK_TAU);
      this.kick *= decay;
      this.echoKick *= decay;
      this.flare *= Math.exp(-dt / ORBIT_FLARE_TAU);
      if (!this.el.hidden) this.drawOrbit();
      this.orbitFrame = requestAnimationFrame(tick);
    };
    this.orbitFrame = requestAnimationFrame(tick);
  }

  private stopOrbit(): void {
    if (this.orbitFrame) cancelAnimationFrame(this.orbitFrame);
    this.orbitFrame = 0;
  }

  /** One frame of Orbit: rotations, the breathing level, the beat flare and the lantern's place. */
  private drawOrbit(): void {
    const o = this.orbit;
    const main = `rotate(${this.orbitAngle.toFixed(2)}deg)`;
    const echo = `rotate(${this.echoAngle.toFixed(2)}deg)`;
    for (const r of o.main) r.style.transform = main;
    for (const r of o.echo) r.style.transform = echo;
    // Breath: a slow swell; a beat flares everything, more so while the arc is racing.
    const breath = 0.5 + 0.5 * Math.sin((this.orbitClock / ORBIT_BREATH_S) * Math.PI * 2);
    const [haze, bloom, crisp] = o.rings;
    if (haze) haze.style.opacity = Math.min(1, 0.34 + breath * 0.18 + this.flare * 0.4).toFixed(3);
    if (bloom) bloom.style.opacity = Math.min(1, 0.72 + breath * 0.16 + this.flare * 0.3).toFixed(3);
    if (crisp) crisp.style.opacity = Math.min(1, 0.7 + breath * 0.08 + this.flare * 0.3).toFixed(3);
    for (const w of o.wide) w.style.opacity = (this.flare * 0.85).toFixed(3);
    this.layerA.style.opacity = (0.13 + breath * 0.06 + this.flare * 0.12).toFixed(3);
    // The lantern: where the arc's head meets the frame, in pixels.
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;
    if (!w || !h) return;
    const phi = ((this.orbitAngle + ORBIT_HEAD_DEG) * Math.PI) / 180;
    const dx = Math.sin(phi);
    const dy = -Math.cos(phi);
    const t = Math.min(w / 2 / Math.max(Math.abs(dx), 1e-6), h / 2 / Math.max(Math.abs(dy), 1e-6));
    const x = w / 2 + dx * t;
    const y = h / 2 + dy * t;
    const s = Math.min(w, h) * (0.55 + this.flare * 0.25);
    o.head.style.width = o.head.style.height = `${s.toFixed(0)}px`;
    o.head.style.transform = `translate(${(x - s / 2).toFixed(1)}px, ${(y - s / 2).toFixed(1)}px)`;
    o.head.style.opacity = Math.min(1, 0.45 + breath * 0.15 + this.flare * 0.4).toFixed(3);
    // The spill: a wide, faint wash pulled toward the head, so the light reaches into the screen.
    const sw = Math.max(w, h) * 1.1;
    o.spill.style.width = o.spill.style.height = `${sw.toFixed(0)}px`;
    o.spill.style.transform = `translate(${(w / 2 + dx * t * 0.55 - sw / 2).toFixed(1)}px, ${(h / 2 + dy * t * 0.55 - sw / 2).toFixed(1)}px)`;
    o.spill.style.opacity = (0.1 + breath * 0.06 + this.flare * 0.14).toFixed(3);
  }

  /** One beat: light walks to the next edges, sweeping along them, and every fourth beat the whole frame flashes. */
  private pulse(strong: boolean): void {
    const n = this.beatCount++;
    this.onBeat?.(strong && n % 4 === 0);
    const sides = n % 4 === 0 && strong ? (["top", "right", "bottom", "left"] as const) : EDGE_ORDER[Math.floor(n / 1) % EDGE_ORDER.length]!;
    for (const side of sides) {
      const e = this.edges[side];
      e.line.animate([{ opacity: 1 }, { opacity: 0.22 }], { duration: FLASH_MS, easing: "cubic-bezier(.2,.7,.3,1)" });
      // Sweep clockwise: along +x on top, +y on right, -x on bottom, -y on left.
      const horizontal = side === "top" || side === "bottom";
      const forward = side === "top" || side === "right";
      const from = forward ? "-60%" : "160%";
      const to = forward ? "160%" : "-60%";
      e.comet.animate(
        [
          { transform: horizontal ? `translateX(${from})` : `translateY(${from})`, opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { transform: horizontal ? `translateX(${to})` : `translateY(${to})`, opacity: 0 },
        ],
        { duration: SWEEP_MS, easing: "cubic-bezier(.3,.6,.4,1)" },
      );
    }
    this.layerA.animate([{ opacity: 0.55 }, { opacity: 0.28 }], { duration: BEAT_MS * 1.6, easing: "ease-out" });
  }

  /** Kept for callers; beat-less tracks are handled inside update(). */
  useFallback(_settings: Settings): void {
    // Music Sync pulses at a calm fallback tempo when a track has no beat data.
  }

  destroy(): void {
    this.stopOrbit();
    this.resize.disconnect();
    this.running.forEach((a) => a.cancel());
    this.spotRuns.forEach((a) => a.cancel());
    this.el.remove();
  }
}
