import { isHexColor } from "./color";

/** Styles the app offers, in number-key order. */
export const STYLE_IDS = ["constellation", "garden", "fisheye", "codestyle", "chat", "brat", "zine", "riso", "riot", "typewriter", "karaoke"] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export const FONT_IDS = ["jakarta", "dm", "serif", "bagel", "shrikhand", "marker", "anton", "fredoka", "gluten", "samarkan", "electro", "bethellen", "chatfavour", "didoska", "bangers", "mono"] as const;
export type FontId = (typeof FONT_IDS)[number];

export const BACKGROUND_IDS = ["auto", "gradient", "cinematic", "ambient", "art", "raw", "grain", "sky", "black"] as const;
export type BackgroundId = (typeof BACKGROUND_IDS)[number];

export const DISPLAY_IDS = ["page", "fullscreen", "window"] as const;
export type DisplayId = (typeof DISPLAY_IDS)[number];

export const BRAT_THEMES = ["lime", "white", "sweat"] as const;
export type BratTheme = (typeof BRAT_THEMES)[number];

export const RISO_PAPERS = ["plum", "album", "cream", "custom"] as const;
export type RisoPaper = (typeof RISO_PAPERS)[number];

export const ZINE_PAPERS = ["classic", "album", "night", "custom"] as const;
export type ZinePaperId = (typeof ZINE_PAPERS)[number];

export const RISO_SWITCHES = ["fade", "mix"] as const;
export type RisoSwitch = (typeof RISO_SWITCHES)[number];



export const GLOW_ANIMATIONS = ["music", "orbit", "default", "idle", "none"] as const;
export type GlowAnimation = (typeof GLOW_ANIMATIONS)[number];

export interface Settings {
  style: StyleId;
  /** What sits behind the lyrics. "auto" picks the best match for the style. */
  background: BackgroundId;
  /** Where the Spotify plugin opens: inside the main view, fullscreen, or a pop-out window. */
  display: DisplayId;
  font: FontId;
  textScale: number;
  /** Shifts lyrics against the music, in ms. Positive shows them earlier, negative later. */
  lyricsOffsetMs: number;
  /** Constellation star size multiplier. */
  starScale: number;
  /** Constellation word size multiplier, on top of text size. */
  starTextScale: number;
  /** Fisheye and Codestyle: how much each lyric leans and bends, 0 = straight. */
  tilt: number;
  manualColors: boolean;
  lyricColor: string;
  highlightColor: string;
  secondaryColor: string;
  glowEnabled: boolean;
  glowColors: 1 | 2;
  glowAnimation: GlowAnimation;
  glowThickness: number;
  glowStrength: number;
  glowOverride: boolean;
  glowPrimary: string;
  glowSecondary: string;
  /** Colour of the moving light in Music Sync and Orbit. Auto takes a bright tint of the album. */
  glowLightAuto: boolean;
  glowLight: string;
  /** Chat: your (right) and their (left) bubble colours. */
  chatMeColor: string;
  chatThemColor: string;
  /** Chat: some lines arrive as shared-location cards. */
  chatCards: boolean;
  /** Chat: how much each word swirls in, 0 = plain fade. */
  chatEffect: number;
  /** Chat: big stickers on words like "home" or "car". */
  chatStickers: boolean;
  /** Chat: iMessage tapback reactions on some bubbles. */
  chatReactions: boolean;
  /** Chat: text emoticons like :) at the end of some messages. */
  chatEmotes: boolean;
  /** Chat: how readily the loudest lines come in ALL CAPS with a slam, 0 = never. */
  chatShout: number;
  /** Chat: put each singer on their own side, using Genius credits. */
  chatSingers: boolean;
  /** The user's own Genius API token, used only to look songs up on api.genius.com. */
  geniusToken: string;
  /** Brat: the flat colour scheme. */
  bratTheme: BratTheme;
  /** Brat: how lo-fi and blurry the lettering is, 0 = sharp. */
  bratFuzz: number;
  /** Brat: mirror every line. */
  bratMirror: boolean;
  /** Zine: the paper and inks. "album" mixes them from the cover; "custom" uses the three below. */
  zinePaper: ZinePaperId;
  zinePaperColor: string;
  zineTextColor: string;
  zineStampColor: string;
  /** Zine: faint toner smears down the edges of the wall. */
  zineSmears: boolean;
  /** Zine: a ragged rim of paper round the stamp letters, so the wall never runs into them. */
  zineRim: boolean;
  /** Riso: the paper and inks. "album" mixes them from the cover's colours. */
  risoPaper: RisoPaper;
  /** Riso: how one line gives way to the next. "fade" is the original; "mix" varies it. */
  risoSwitch: RisoSwitch;
  /** Riso, "custom" paper: the paper, main ink and second (off-register) ink. */
  risoPaperColor: string;
  risoInkColor: string;
  risoPopColor: string;
  /** Riso: halftone crops of the album cover in the gaps. */
  risoPhotos: boolean;
  /** Riso: the shooting star that falls onto the big word. */
  risoStar: boolean;
  companion: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  style: "fisheye",
  background: "auto",
  display: "page",
  font: "jakarta",
  textScale: 1,
  lyricsOffsetMs: 0,
  starScale: 1,
  starTextScale: 1,
  tilt: 0.5,
  manualColors: false,
  lyricColor: "#f4f1ea",
  highlightColor: "#ff9f43",
  secondaryColor: "#8f8fa6",
  glowEnabled: true,
  glowColors: 2,
  glowAnimation: "music",
  glowThickness: 3,
  glowStrength: 28,
  glowOverride: false,
  glowPrimary: "#8b5cf6",
  glowSecondary: "#ec4899",
  glowLightAuto: true,
  glowLight: "#ffffff",
  chatMeColor: "#0a84ff",
  chatThemColor: "#26252a",
  chatCards: true,
  chatEffect: 0.5,
  chatStickers: true,
  chatReactions: true,
  chatEmotes: true,
  chatShout: 0.5,
  chatSingers: true,
  geniusToken: "",
  bratTheme: "lime",
  bratFuzz: 0.5,
  bratMirror: false,
  zinePaper: "classic",
  zinePaperColor: "#ece3cb",
  zineTextColor: "#2b2621",
  zineStampColor: "#e3202c",
  zineSmears: true,
  zineRim: true,
  risoPaper: "plum",
  risoSwitch: "fade",
  risoPaperColor: "#2b1734",
  risoInkColor: "#ff4a33",
  risoPopColor: "#ff4fb3",
  risoPhotos: true,
  risoStar: true,
  companion: true,
};

const clamp = (value: unknown, min: number, max: number, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

function oneOf<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

const bool = (value: unknown, fallback: boolean): boolean => (typeof value === "boolean" ? value : fallback);
const color = (value: unknown, fallback: string): string => (isHexColor(value) ? value : fallback);
/** API tokens are plain URL-safe strings; anything else is dropped. */
const token = (value: unknown): string => (typeof value === "string" && /^[A-Za-z0-9_-]{1,200}$/.test(value.trim()) ? value.trim() : "");

/** Accepts untrusted stored or received data and returns complete, valid settings. */
export function sanitizeSettings(input: unknown): Settings {
  const v = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  return {
    style: oneOf(STYLE_IDS, v.style, d.style),
    // Older builds stored a boolean "visual" for the album art background.
    background: oneOf(BACKGROUND_IDS, v.background, v.visual === true ? "art" : d.background),
    display: oneOf(DISPLAY_IDS, v.display, d.display),
    font: oneOf(FONT_IDS, v.font, d.font),
    textScale: clamp(v.textScale, 0.6, 1.6, d.textScale),
    lyricsOffsetMs: clamp(v.lyricsOffsetMs, -1000, 1000, d.lyricsOffsetMs),
    starScale: clamp(v.starScale, 0.5, 2.5, d.starScale),
    starTextScale: clamp(v.starTextScale, 0.6, 2.4, d.starTextScale),
    tilt: clamp(v.tilt, 0, 1, d.tilt),
    manualColors: bool(v.manualColors, d.manualColors),
    lyricColor: color(v.lyricColor, d.lyricColor),
    highlightColor: color(v.highlightColor, d.highlightColor),
    secondaryColor: color(v.secondaryColor, d.secondaryColor),
    glowEnabled: bool(v.glowEnabled, d.glowEnabled),
    glowColors: v.glowColors === 1 ? 1 : 2,
    glowAnimation: oneOf(GLOW_ANIMATIONS, v.glowAnimation, d.glowAnimation),
    glowThickness: clamp(v.glowThickness, 1, 10, d.glowThickness),
    glowStrength: clamp(v.glowStrength, 0, 80, d.glowStrength),
    glowOverride: bool(v.glowOverride, d.glowOverride),
    glowPrimary: color(v.glowPrimary, d.glowPrimary),
    glowSecondary: color(v.glowSecondary, d.glowSecondary),
    glowLightAuto: bool(v.glowLightAuto, d.glowLightAuto),
    glowLight: color(v.glowLight, d.glowLight),
    chatMeColor: color(v.chatMeColor, d.chatMeColor),
    chatThemColor: color(v.chatThemColor, d.chatThemColor),
    chatCards: bool(v.chatCards, d.chatCards),
    chatEffect: clamp(v.chatEffect, 0, 1, d.chatEffect),
    chatStickers: bool(v.chatStickers, d.chatStickers),
    chatReactions: bool(v.chatReactions, d.chatReactions),
    chatEmotes: bool(v.chatEmotes, d.chatEmotes),
    chatShout: clamp(v.chatShout, 0, 1, d.chatShout),
    chatSingers: bool(v.chatSingers, d.chatSingers),
    geniusToken: token(v.geniusToken),
    bratTheme: oneOf(BRAT_THEMES, v.bratTheme, d.bratTheme),
    bratFuzz: clamp(v.bratFuzz, 0, 1, d.bratFuzz),
    bratMirror: bool(v.bratMirror, d.bratMirror),
    zinePaper: oneOf(ZINE_PAPERS, v.zinePaper, d.zinePaper),
    zinePaperColor: color(v.zinePaperColor, d.zinePaperColor),
    zineTextColor: color(v.zineTextColor, d.zineTextColor),
    zineStampColor: color(v.zineStampColor, d.zineStampColor),
    zineSmears: bool(v.zineSmears, d.zineSmears),
    zineRim: bool(v.zineRim, d.zineRim),
    risoPaper: oneOf(RISO_PAPERS, v.risoPaper, d.risoPaper),
    risoSwitch: oneOf(RISO_SWITCHES, v.risoSwitch, d.risoSwitch),
    risoPaperColor: color(v.risoPaperColor, d.risoPaperColor),
    risoInkColor: color(v.risoInkColor, d.risoInkColor),
    risoPopColor: color(v.risoPopColor, d.risoPopColor),
    risoPhotos: bool(v.risoPhotos, d.risoPhotos),
    risoStar: bool(v.risoStar, d.risoStar),
    companion: bool(v.companion, d.companion),
  };
}
