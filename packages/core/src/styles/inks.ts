// Real risograph drum colours and small colour helpers, shared by the print styles (Riso, Zine).

/** Real risograph drum colours: bright ones for dark paper, strong ones for cream. */
export const BRIGHT_INKS = [
  { hue: 5, ink: "#ff4a33" },
  { hue: 22, ink: "#ff7a1a" },
  { hue: 42, ink: "#ffb511" },
  { hue: 56, ink: "#ffe94a" },
  { hue: 140, ink: "#4fdc86" },
  { hue: 178, ink: "#7fe3d8" },
  { hue: 200, ink: "#5ec8f2" },
  { hue: 222, ink: "#7ea6ff" },
  { hue: 262, ink: "#b79dff" },
  { hue: 290, ink: "#d77bff" },
  { hue: 325, ink: "#ff4fb3" },
] as const;
export const STRONG_INKS = [
  { hue: 358, ink: "#e8202c" },
  { hue: 20, ink: "#ff5a00" },
  { hue: 40, ink: "#d98a00" },
  { hue: 150, ink: "#00a95c" },
  { hue: 184, ink: "#00838a" },
  { hue: 205, ink: "#0078bf" },
  { hue: 228, ink: "#3255a4" },
  { hue: 262, ink: "#765ba7" },
  { hue: 330, ink: "#ff3d9a" },
  { hue: 345, ink: "#a3164a" },
] as const;

export function hsv(hex: string): { h: number; s: number; v: number } | null {
  const n = Number.parseInt(hex.trim().replace("#", "").slice(0, 6), 16);
  if (!Number.isFinite(n) || !/^#?[0-9a-f]{6}$/i.test(hex.trim())) return null;
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = d === 0 ? 0 : (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  return { h, s: max ? d / max : 0, v: max };
}

export const hueGap = (a: number, b: number) => {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
};
/** The colour in `list` nearest `hue`, never `skip` itself. */
export function nearest<T extends { hue: number }>(list: readonly T[], hue: number, skip?: T): T {
  let best = list[0]!;
  let gap = 999;
  for (const c of list) {
    if (c === skip) continue;
    const d = hueGap(c.hue, hue);
    if (d < gap) {
      gap = d;
      best = c;
    }
  }
  return best;
}

export const hsvHex = (h: number, s: number, v: number) => {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return `#${[f(5), f(3), f(1)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
};
