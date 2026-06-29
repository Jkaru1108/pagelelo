export type ScreenId = "landing" | "size" | "theme" | "editor" | "export";

export interface CardSizeOption {
  id: string;
  label: string;
  sub: string;
  /** width in millimetres */
  wmm: number;
  /** height in millimetres */
  hmm: number;
}

export type ThemeId =
  | "clean"
  | "lined"
  | "flashcard"
  | "cue"
  | "grid"
  | "dark"
  | "pastel"
  | "reminder";

export interface ThemeOption {
  id: ThemeId;
  label: string;
  desc: string;
  /** true when the theme renders on a dark surface */
  dark?: boolean;
}

export type TextAlign = "left" | "center" | "right";

export interface TextStyle {
  fontFamily: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: TextAlign;
  lineHeight: number;
  /** optional body text colour override (defaults to the theme text colour) */
  color?: string;
}

export interface Card {
  id: string;
  title: string;
  body: string;
  emoji?: string;
  /** position + size on the A4 page, in millimetres */
  x: number;
  y: number;
  w: number;
  h: number;
  style: TextStyle;
}

export interface PageData {
  id: string;
  cards: Card[];
}

export interface ProjectState {
  docTitle: string;
  sizeId: string;
  themeId: ThemeId;
  pages: PageData[];
  activePageId: string;
  selectedCardId: string | null;
}
