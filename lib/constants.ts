import type {
  CardSizeOption,
  ScreenId,
  TextStyle,
  ThemeId,
  ThemeOption,
} from "./types";

export const A4 = { wmm: 210, hmm: 297 } as const;

/** Canonical onboarding/editor flow order. */
export const SCREEN_ORDER: ScreenId[] = [
  "landing",
  "size",
  "theme",
  "editor",
  "export",
];

export const CARD_SIZES: CardSizeOption[] = [
  { id: "note", label: "10 × 7 cm", sub: "Study notes", wmm: 100, hmm: 70 },
  { id: "flash", label: "12.5 × 7.5 cm", sub: "Flashcards", wmm: 125, hmm: 75 },
  {
    id: "present",
    label: "15 × 10 cm",
    sub: "Presentation cards",
    wmm: 150,
    hmm: 100,
  },
  { id: "pocket", label: "3 × 5 in", sub: "Pocket cards", wmm: 76.2, hmm: 127 },
  { id: "study", label: "4 × 6 in", sub: "Study cards", wmm: 101.6, hmm: 152.4 },
];

export function getSize(id: string): CardSizeOption {
  return CARD_SIZES.find((s) => s.id === id) ?? CARD_SIZES[0];
}

export const THEMES: ThemeOption[] = [
  { id: "clean", label: "Clean", desc: "Simple and clean for any subject." },
  { id: "lined", label: "Lined Notes", desc: "Classic ruled lines for notes." },
  { id: "flashcard", label: "Flashcard", desc: "Bold border for focused recall." },
  { id: "cue", label: "Speech Cue Card", desc: "Header space for cues." },
  { id: "grid", label: "Grid Study", desc: "Perfect for diagrams & charts." },
  { id: "dark", label: "Minimal Dark", desc: "Dark & minimal for less strain.", dark: true },
  { id: "pastel", label: "Pastel Soft", desc: "Soft colors for a calm vibe." },
  { id: "reminder", label: "Reminder", desc: "Highlight key points easily." },
];

export function getTheme(id: ThemeId): ThemeOption {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export type ThemePattern = "none" | "lines" | "grid";

export interface ThemeStyle {
  /** Solid surface colour used by the canvas renderer. */
  surface: string;
  /** Optional CSS background applied in the DOM (e.g. soft gradient). */
  surfaceCss?: string;
  /** "gradient" renders the brand gradient, otherwise a solid colour. */
  titleMode: "gradient" | string;
  text: string;
  muted: string;
  line: string;
  border: string;
  borderWidth: number;
  accent: string;
  pattern: ThemePattern;
  /** classic notebook left margin rule */
  marginRule?: boolean;
  /** header band (speech cue) */
  header?: boolean;
  /** left accent bar + marker (reminder) */
  marker?: boolean;
  dark?: boolean;
}

/**
 * Strict palette only: white / #F8FAFC, ink #0F172A, gradient #2563EB→#7C3AED,
 * soft #A5B4FC / #C4B5FD, and neutral slate. The "Reminder" theme uses the soft
 * indigo highlight (instead of amber) to stay on-palette.
 */
export const THEME_STYLES: Record<ThemeId, ThemeStyle> = {
  clean: {
    surface: "#ffffff",
    titleMode: "gradient",
    text: "#475569",
    muted: "#94a3b8",
    line: "rgba(148,163,184,0.26)",
    border: "#eaeef4",
    borderWidth: 1,
    accent: "#7c3aed",
    pattern: "lines",
  },
  lined: {
    surface: "#ffffff",
    titleMode: "#2563eb",
    text: "#334155",
    muted: "#94a3b8",
    line: "rgba(99,102,241,0.22)",
    border: "#e2e8f0",
    borderWidth: 1,
    accent: "#c4b5fd",
    pattern: "lines",
    marginRule: true,
  },
  flashcard: {
    surface: "#ffffff",
    titleMode: "gradient",
    text: "#475569",
    muted: "#94a3b8",
    line: "rgba(148,163,184,0.22)",
    border: "#7c3aed",
    borderWidth: 2.5,
    accent: "#2563eb",
    pattern: "none",
  },
  cue: {
    surface: "#ffffff",
    titleMode: "gradient",
    text: "#475569",
    muted: "#94a3b8",
    line: "rgba(148,163,184,0.26)",
    border: "#e7e9f5",
    borderWidth: 1,
    accent: "#7c3aed",
    pattern: "lines",
    header: true,
  },
  grid: {
    surface: "#ffffff",
    titleMode: "gradient",
    text: "#334155",
    muted: "#94a3b8",
    line: "rgba(99,102,241,0.16)",
    border: "#e2e8f0",
    borderWidth: 1,
    accent: "#2563eb",
    pattern: "grid",
  },
  dark: {
    surface: "#0f172a",
    titleMode: "#c4b5fd",
    text: "#cbd5e1",
    muted: "#64748b",
    line: "rgba(148,163,184,0.16)",
    border: "rgba(148,163,184,0.18)",
    borderWidth: 1,
    accent: "#a5b4fc",
    pattern: "grid",
    dark: true,
  },
  pastel: {
    surface: "#f3f2fe",
    surfaceCss: "linear-gradient(160deg, #eef2ff 0%, #f5f3ff 60%, #faf5ff 100%)",
    titleMode: "gradient",
    text: "#64748b",
    muted: "#a5b4fc",
    line: "rgba(165,180,252,0.4)",
    border: "#e7e5fb",
    borderWidth: 1,
    accent: "#7c3aed",
    pattern: "lines",
  },
  reminder: {
    surface: "#f7f6fe",
    surfaceCss: "linear-gradient(180deg, #faf9ff 0%, #f4f3fe 100%)",
    titleMode: "#0f172a",
    text: "#475569",
    muted: "#94a3b8",
    line: "rgba(165,180,252,0.45)",
    border: "#e7e5fb",
    borderWidth: 1,
    accent: "#7c3aed",
    pattern: "lines",
    marker: true,
  },
};

export interface FontOption {
  id: string;
  label: string;
  stack: string;
}

export const FONTS: FontOption[] = [
  {
    id: "inter",
    label: "Inter",
    stack: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
  },
  { id: "serif", label: "Serif", stack: 'Georgia, "Times New Roman", serif' },
  {
    id: "mono",
    label: "Mono",
    stack: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
  {
    id: "rounded",
    label: "Rounded",
    stack:
      '"SF Pro Rounded", ui-rounded, "Hiragino Maru Gothic ProN", system-ui, sans-serif',
  },
  {
    id: "system",
    label: "System",
    stack: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  { id: "arial", label: "Arial", stack: "Arial, Helvetica, sans-serif" },
  { id: "calibri", label: "Calibri", stack: "Calibri, Arial, sans-serif" },
  { id: "verdana", label: "Verdana", stack: "Verdana, sans-serif" },
  { id: "trebuchet", label: "Trebuchet", stack: '"Trebuchet MS", sans-serif' },
  { id: "georgia", label: "Georgia", stack: "Georgia, serif" },
  { id: "courier", label: "Courier New", stack: '"Courier New", monospace' },
  { id: "comic", label: "Comic Sans", stack: '"Comic Sans MS", cursive' },
  { id: "impact", label: "Impact", stack: "Impact, fantasy" },
  { id: "tahoma", label: "Tahoma", stack: "Tahoma, sans-serif" },
  { id: "lucida", label: "Lucida Sans", stack: '"Lucida Sans Unicode", sans-serif' },
  { id: "palatino", label: "Palatino", stack: '"Palatino Linotype", Palatino, serif' },
  { id: "bookman", label: "Bookman", stack: '"Bookman Old Style", serif' },
  { id: "gill", label: "Gill Sans", stack: '"Gill Sans", sans-serif' },
  { id: "optima", label: "Optima", stack: "Optima, sans-serif" },
  { id: "copperplate", label: "Copperplate", stack: "Copperplate, fantasy" },
  { id: "brush", label: "Brush Script", stack: '"Brush Script MT", cursive' },
  { id: "chalkboard", label: "Chalkboard", stack: "Chalkboard, fantasy" },
  { id: "menlo", label: "Menlo", stack: "Menlo, monospace" },
  { id: "consolas", label: "Consolas", stack: "Consolas, monospace" },
];

export function fontLabel(stack: string): string {
  return FONTS.find((f) => f.stack === stack)?.label ?? "Inter";
}

export const FONT_SIZE_MIN = 8;
export const FONT_SIZE_MAX = 48;

export const DEFAULT_TEXT_STYLE: TextStyle = {
  fontFamily: FONTS[0].stack,
  fontSize: 14,
  bold: false,
  italic: false,
  underline: false,
  align: "left",
  lineHeight: 1.5,
};

export const EMOJIS: string[] = [
  "🧫", "🔬", "🧬", "🧠", "🌿", "🪴", "❤️", "🫁",
  "🦴", "🩸", "⚛️", "🧪", "🔭", "🌍", "🌡️", "⚡",
  "💡", "📚", "✏️", "📝", "➗", "🧮", "🗺️", "🏛️",
  "🎯", "✅", "⭐", "🔑", "📌", "🧩", "🌙", "🔥",
];

export interface SeedCard {
  title: string;
  body: string;
  emoji: string;
}

export const SEED_CARDS: SeedCard[] = [
  {
    title: "Cell Structure",
    emoji: "🧫",
    body: "The basic structural and functional unit of every living organism.",
  },
  {
    title: "Mitochondria",
    emoji: "🔬",
    body: "The powerhouse of the cell — produces ATP through respiration.",
  },
  {
    title: "Photosynthesis",
    emoji: "🌿",
    body: "Plants turn light, water and CO₂ into glucose and oxygen.",
  },
  {
    title: "Plant Cell",
    emoji: "🪴",
    body: "Has a cell wall, chloroplasts and a large central vacuole.",
  },
];

export const STORAGE_KEY = "pagelelo:project:v1";
