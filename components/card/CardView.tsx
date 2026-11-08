import { mmToPx } from "@/lib/utils";
import type { Card, ThemeId } from "@/lib/types";
import {
  CARD_PAD_MM,
  CardAccentBar,
  CardEmoji,
  CardLines,
  CardMargin,
  bodyTextStyle,
  cardFrameStyle,
  getThemeStyle,
  titleOffsetPx,
  titleStyle,
} from "./CardParts";

/** Static, non-interactive card render (thumbnails + export preview). */
export function CardView({ card, themeId }: { card: Card; themeId: ThemeId }) {
  const theme = getThemeStyle(themeId);
  const pad = mmToPx(CARD_PAD_MM);
  return (
    <div
      style={{
        position: "absolute",
        left: mmToPx(card.x),
        top: mmToPx(card.y),
        width: mmToPx(card.w),
        height: mmToPx(card.h),
        overflow: "hidden",
        ...cardFrameStyle(theme),
      }}
    >
      <CardAccentBar theme={theme} />
      <CardLines card={card} theme={theme} />
      <CardMargin theme={theme} />
      <CardEmoji card={card} />
      {card.title && (
        <div
          style={{
            position: "absolute",
            left: pad + (theme.marker ? mmToPx(3) : 0),
            right: pad,
            top: pad,
            ...titleStyle(card, theme),
          }}
        >
          {card.title}
        </div>
      )}
      {card.body.trim() && (
        <div
          style={{
            position: "absolute",
            left: pad + (theme.marker ? mmToPx(3) : 0),
            right: pad,
            top: titleOffsetPx(card),
            bottom: pad,
            overflow: "hidden",
            ...bodyTextStyle(card, theme),
          }}
        >
          {card.body}
        </div>
      )}
    </div>
  );
}
