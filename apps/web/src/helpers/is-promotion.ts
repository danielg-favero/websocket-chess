import { BOARD_SIZE, type Coordinates } from "@websocket-chess/shared";

import type { Board } from "@domain/models/game-model";

export function isPromotion(
  board: Board,
  from: Coordinates,
  to: Coordinates,
): boolean {
  const piece = board.grid[from.y][from.x];

  if (piece?.type !== "PAWN") return false;

  const isWhite = piece.color.value === "WHITE";
  const direction = isWhite ? -1 : 1;
  const promotionRow = isWhite ? 0 : BOARD_SIZE - 1;

  if (to.y !== promotionRow || to.y !== from.y + direction) return false;

  const target = board.grid[to.y][to.x];
  const dx = Math.abs(from.x - to.x);

  if (dx === 0) return target === null;

  return (
    dx === 1 && target !== null && target.color.value !== piece.color.value
  );
}
