import { TPieceType } from "@websocket-chess/shared";

export const PROMOTION_TYPES = [
  "QUEEN",
  "ROOK",
  "BISHOP",
  "KNIGHT",
] as const satisfies TPieceType[];

export type TPromotionType = (typeof PROMOTION_TYPES)[number];
