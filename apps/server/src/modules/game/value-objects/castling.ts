import { TColorValue } from "@websocket-chess/shared";

export const KING_COLUMN = 4;

export const CASTLING_ROWS: Record<TColorValue, number> = {
  WHITE: 7,
  BLACK: 0,
};

export const CASTLING_ROOK_COLUMNS = {
  kingSide: { from: 7, to: 5 },
  queenSide: { from: 0, to: 3 },
} as const;

export type TCastlingSide = keyof typeof CASTLING_ROOK_COLUMNS;

export type TCastlingRights = Record<
  TColorValue,
  Record<TCastlingSide, boolean>
>;
