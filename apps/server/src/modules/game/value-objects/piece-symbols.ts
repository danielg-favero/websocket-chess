import { TPieceType } from "@websocket-chess/shared";

export const EMPTY_SYMBOL = "-";

export const PIECE_SYMBOLS: Record<TPieceType, string> = {
  KING: "K",
  QUEEN: "Q",
  ROOK: "R",
  BISHOP: "B",
  KNIGHT: "N",
  PAWN: "P",
};
