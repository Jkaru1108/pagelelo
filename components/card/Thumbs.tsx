import { mmToPx } from "@/lib/utils";
import type { Card, PageData, ThemeId } from "@/lib/types";
import { CardView } from "./CardView";
import { Sheet, SHEET_H, SHEET_W } from "./Sheet";

/** A scaled-down preview of a full A4 page. */
export function PageThumb({
  page,
  themeId,
  width,
}: {
  page: PageData;
  themeId: ThemeId;
  width: number;
}) {
  const scale = width / SHEET_W;
  return (
    <div
      style={{
        width,
        height: SHEET_H * scale,
        position: "relative",
        overflow: "hidden",
        background: "#fff",
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          width: SHEET_W,
          height: SHEET_H,
        }}
      >
        <Sheet flat>
          {page.cards.map((card) => (
            <CardView key={card.id} card={card} themeId={themeId} />
          ))}
        </Sheet>
      </div>
    </div>
  );
}

/** A scaled-down preview of a single card (used in the cards list). */
export function MiniCard({
  card,
  themeId,
  width,
}: {
  card: Card;
  themeId: ThemeId;
  width: number;
}) {
  const cardW = mmToPx(card.w);
  const cardH = mmToPx(card.h);
  const scale = width / cardW;
  return (
    <div
      style={{
        width,
        height: cardH * scale,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          width: cardW,
          height: cardH,
        }}
      >
        <CardView card={{ ...card, x: 0, y: 0 }} themeId={themeId} />
      </div>
    </div>
  );
}
