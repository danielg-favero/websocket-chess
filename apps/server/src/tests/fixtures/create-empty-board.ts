import { BOARD_SIZE } from "@websocket-chess/shared";

import { Position } from "@modules/game/domain/objects/position.object";

export const BOARD_POSITIONS = Array.from(
  { length: BOARD_SIZE * BOARD_SIZE },
  (_, index) =>
    new Position(index % BOARD_SIZE, Math.floor(index / BOARD_SIZE)),
);
