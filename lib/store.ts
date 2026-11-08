import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  DEFAULT_TEXT_STYLE,
  SCREEN_ORDER,
  STORAGE_KEY,
  getSize,
} from "./constants";
import { gridFor } from "./layout";
import type {
  Card,
  PageData,
  ScreenId,
  TextStyle,
  ThemeId,
} from "./types";
import { clamp, round, uid } from "./utils";

const ZOOM_MIN = 40;
const ZOOM_MAX = 220;
const HISTORY_LIMIT = 60;

interface HistorySnap {
  pages: PageData[];
  activePageId: string;
}

function makeCard(
  partial: Partial<Card> & Pick<Card, "x" | "y" | "w" | "h">,
): Card {
  return {
    id: uid("card"),
    title: "",
    body: "",
    emoji: undefined,
    style: { ...DEFAULT_TEXT_STYLE },
    ...partial,
  };
}

function seedPages(): PageData[] {
  return [{ id: uid("page"), cards: [] }];
}

/** Re-flow every card on every page into the grid for a new size. */
function relayout(pages: PageData[], sizeId: string): PageData[] {
  const grid = gridFor(getSize(sizeId));
  return pages.map((page) => ({
    ...page,
    cards: page.cards.map((card, i) => {
      const { x, y } = grid.slot(i % grid.slotsPerPage);
      return {
        ...card,
        x: round(x),
        y: round(y),
        w: round(grid.cellW),
        h: round(grid.cellH),
      };
    }),
  }));
}

export interface AppState {
  screen: ScreenId;
  /** Furthest step index the user has legitimately reached (flow gating). */
  progress: number;
  zoom: number;

  docTitle: string;
  sizeId: string;
  themeId: ThemeId;
  pages: PageData[];
  activePageId: string;
  selectedCardId: string | null;
  defaultStyle: TextStyle;

  past: HistorySnap[];
  future: HistorySnap[];

  // navigation
  setScreen: (screen: ScreenId) => void;

  // onboarding
  setSize: (sizeId: string) => void;
  setTheme: (themeId: ThemeId) => void;
  setDocTitle: (title: string) => void;

  // cards
  addCard: () => void;
  deleteCard: (id: string) => void;
  duplicateCard: (id: string) => void;
  selectCard: (id: string | null) => void;
  updateCard: (id: string, patch: Partial<Card>) => void;
  moveCard: (id: string, x: number, y: number) => void;
  resizeCard: (id: string, w: number, h: number, x?: number, y?: number) => void;
  setPageCards: (pageId: string, cards: Card[]) => void;

  // pages
  addPage: () => void;
  deletePage: (pageId: string) => void;
  setActivePage: (pageId: string) => void;

  // styling
  patchStyle: (patch: Partial<TextStyle>) => void;

  // view
  setZoom: (zoom: number) => void;

  // history
  commit: () => void;
  undo: () => void;
  redo: () => void;

  reset: () => void;
}

function initialProject() {
  const sizeId = "note";
  const pages = seedPages();
  return {
    docTitle: "My Notes",
    sizeId,
    themeId: "clean" as ThemeId,
    pages,
    activePageId: pages[0].id,
    selectedCardId: null,
    defaultStyle: { ...DEFAULT_TEXT_STYLE },
  };
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      screen: "landing",
      progress: 0,
      zoom: 100,
      past: [],
      future: [],
      ...initialProject(),

      // Flow gating: users can move back freely, but may only advance one
      // step past the furthest step they have already completed. This makes
      // it impossible to deep-jump to Export without finishing the flow.
      setScreen: (screen) =>
        set((s) => {
          const target = SCREEN_ORDER.indexOf(screen);
          if (target === -1 || target > s.progress + 1) return s;
          return { screen, progress: Math.max(s.progress, target) };
        }),

      setSize: (sizeId) =>
        set((s) => ({ sizeId, pages: relayout(s.pages, sizeId) })),

      setTheme: (themeId) => set({ themeId }),

      setDocTitle: (docTitle) => set({ docTitle }),

      addCard: () => {
        get().commit();
        set((s) => {
          const grid = gridFor(getSize(s.sizeId));
          const pageIdx = s.pages.findIndex((p) => p.id === s.activePageId);
          const page = s.pages[pageIdx] ?? s.pages[0];

          // Keep the user on the current paper. New pages are intentional.
          if (page.cards.length >= grid.slotsPerPage) {
            return s;
          }

          const { x, y } = grid.slot(page.cards.length);
          const card = makeCard({
            title: "",
            x: round(x),
            y: round(y),
            w: round(grid.cellW),
            h: round(grid.cellH),
            style: { ...s.defaultStyle },
          });
          const pages = s.pages.map((p) =>
            p.id === page.id ? { ...p, cards: [...p.cards, card] } : p,
          );
          return { pages, selectedCardId: card.id };
        });
      },

      deleteCard: (id) => {
        get().commit();
        set((s) => ({
          pages: s.pages.map((p) => ({
            ...p,
            cards: p.cards.filter((c) => c.id !== id),
          })),
          selectedCardId: s.selectedCardId === id ? null : s.selectedCardId,
        }));
      },

      duplicateCard: (id) => {
        get().commit();
        set((s) => {
          let newId: string | null = null;
          const pages = s.pages.map((p) => {
            const idx = p.cards.findIndex((c) => c.id === id);
            if (idx === -1) return p;
            const src = p.cards[idx];
            const copy = makeCard({
              ...src,
              x: round(clamp(src.x + 6, 0, 210 - src.w)),
              y: round(clamp(src.y + 6, 0, 297 - src.h)),
              style: { ...src.style },
            });
            newId = copy.id;
            const cards = [...p.cards];
            cards.splice(idx + 1, 0, copy);
            return { ...p, cards };
          });
          return { pages, selectedCardId: newId ?? s.selectedCardId };
        });
      },

      selectCard: (id) => set({ selectedCardId: id }),

      updateCard: (id, patch) =>
        set((s) => ({
          pages: s.pages.map((p) => ({
            ...p,
            cards: p.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)),
          })),
        })),

      moveCard: (id, x, y) =>
        set((s) => ({
          pages: s.pages.map((p) => ({
            ...p,
            cards: p.cards.map((c) =>
              c.id === id ? { ...c, x: round(x), y: round(y) } : c,
            ),
          })),
        })),

      resizeCard: (id, w, h, x, y) =>
        set((s) => ({
          pages: s.pages.map((p) => ({
            ...p,
            cards: p.cards.map((c) =>
              c.id === id
                ? {
                    ...c,
                    w: round(w),
                    h: round(h),
                    x: x !== undefined ? round(x) : c.x,
                    y: y !== undefined ? round(y) : c.y,
                  }
                : c,
            ),
          })),
        })),

      setPageCards: (pageId, cards) => {
        get().commit();
        set((s) => ({
          pages: s.pages.map((p) => (p.id === pageId ? { ...p, cards } : p)),
        }));
      },

      addPage: () => {
        get().commit();
        set((s) => {
          const page: PageData = { id: uid("page"), cards: [] };
          return {
            pages: [...s.pages, page],
            activePageId: page.id,
            selectedCardId: null,
          };
        });
      },

      deletePage: (pageId) => {
        get().commit();
        set((s) => {
          if (s.pages.length <= 1) return s;
          const idx = s.pages.findIndex((p) => p.id === pageId);
          const pages = s.pages.filter((p) => p.id !== pageId);
          const activePageId =
            s.activePageId === pageId
              ? pages[Math.max(0, idx - 1)].id
              : s.activePageId;
          return { pages, activePageId, selectedCardId: null };
        });
      },

      setActivePage: (pageId) =>
        set({ activePageId: pageId, selectedCardId: null }),

      patchStyle: (patch) =>
        set((s) => {
          if (s.selectedCardId) {
            return {
              pages: s.pages.map((p) => ({
                ...p,
                cards: p.cards.map((c) =>
                  c.id === s.selectedCardId
                    ? { ...c, style: { ...c.style, ...patch } }
                    : c,
                ),
              })),
              defaultStyle: { ...s.defaultStyle, ...patch },
            };
          }
          return { defaultStyle: { ...s.defaultStyle, ...patch } };
        }),

      setZoom: (zoom) => set({ zoom: clamp(Math.round(zoom), ZOOM_MIN, ZOOM_MAX) }),

      commit: () =>
        set((s) => ({
          past: [
            ...s.past.slice(-(HISTORY_LIMIT - 1)),
            { pages: s.pages, activePageId: s.activePageId },
          ],
          future: [],
        })),

      undo: () =>
        set((s) => {
          if (s.past.length === 0) return s;
          const prev = s.past[s.past.length - 1];
          return {
            past: s.past.slice(0, -1),
            future: [
              { pages: s.pages, activePageId: s.activePageId },
              ...s.future,
            ].slice(0, HISTORY_LIMIT),
            pages: prev.pages,
            activePageId: prev.activePageId,
            selectedCardId: null,
          };
        }),

      redo: () =>
        set((s) => {
          if (s.future.length === 0) return s;
          const nextSnap = s.future[0];
          return {
            future: s.future.slice(1),
            past: [
              ...s.past.slice(-(HISTORY_LIMIT - 1)),
              { pages: s.pages, activePageId: s.activePageId },
            ],
            pages: nextSnap.pages,
            activePageId: nextSnap.activePageId,
            selectedCardId: null,
          };
        }),

      reset: () =>
        set({
          screen: "landing",
          progress: 0,
          zoom: 100,
          past: [],
          future: [],
          ...initialProject(),
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      version: 7,
      // v1 payloads persisted `screen`, which made "/" resume mid-flow.
      // Strip it and derive flow progress so old users keep their access.
      migrate: (persisted) => {
        const old = persisted as Partial<AppState> & { screen?: ScreenId };
        const { screen, ...rest } = old;
        const fromScreen = screen ? SCREEN_ORDER.indexOf(screen) : 0;
        const demoTitles = new Set([
          "Cell Structure",
          "Mitochondria",
          "Photosynthesis",
          "Plant Cell",
          "New card",
          "Untitled",
        ]);
        const cards = rest.pages?.flatMap((page) => page.cards) ?? [];
        const isUntouchedDemo =
          cards.length > 0 &&
          cards.every(
            (card) =>
              demoTitles.has(card.title) &&
              card.body.trim() === "",
          );
        const isBlankStarter =
          cards.length > 1 &&
          cards.every((card) => !card.title.trim() && !card.body.trim());
        const starterCard = cards.length === 1 ? cards[0] : undefined;
        const hasAccidentalStarterText =
          starterCard &&
          !starterCard.body.trim() &&
          /^[a-z]{6,}$/i.test(starterCard.title.trim());
        const blankPage = {
          id: uid("page"),
          cards: isBlankStarter || hasAccidentalStarterText
            ? [{ ...(starterCard ?? cards[0]), title: "", body: "" }]
            : [],
        };
        const pages = (isUntouchedDemo || isBlankStarter || hasAccidentalStarterText
          ? [blankPage]
          : rest.pages ?? []
        ).map((page) => ({
          ...page,
          cards: page.cards.map((card) => {
            const style = Object.fromEntries(
              Object.entries(card.style).filter(([key]) => key !== "highlightColor"),
            ) as TextStyle;
            return { ...card, style };
          }),
        }));
        return {
          ...rest,
          pages,
          activePageId: isUntouchedDemo || isBlankStarter || hasAccidentalStarterText
            ? blankPage.id
            : rest.activePageId,
          progress: Math.max(rest.progress ?? 0, fromScreen),
        };
      },
      // Note: `screen` is deliberately NOT persisted — "/" must always boot
      // on the Landing screen. Project data + flow progress are preserved,
      // so selections and cards survive reloads without resetting.
      partialize: (s) => ({
        progress: s.progress,
        docTitle: s.docTitle,
        sizeId: s.sizeId,
        themeId: s.themeId,
        pages: s.pages,
        activePageId: s.activePageId,
        defaultStyle: s.defaultStyle,
      }),
    },
  ),
);

export { ZOOM_MIN, ZOOM_MAX };
