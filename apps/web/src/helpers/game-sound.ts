import type { Game } from "@domain/models/game-model";
import {
  GAME_SOUNDS,
  type TGameSound,
} from "@domain/models/game-sound.model";

import type { TMoveType } from "@websocket-chess/shared";

const MOVE_SOUNDS: Record<TMoveType, TGameSound> = {
  MOVE: GAME_SOUNDS.MOVE,
  CAPTURE: GAME_SOUNDS.CAPTURE,
  CASTLE: GAME_SOUNDS.CASTLE,
  PROMOTION: GAME_SOUNDS.PROMOTE,
};

const FINISHED_STATUSES = new Set(["CHECKMATE", "RESIGNED", "DRAW"]);

export const getGameSound = (game: Game): TGameSound | null => {
  if (FINISHED_STATUSES.has(game.status)) return GAME_SOUNDS.GAME_END;
  if (!game.lastMove) return null;
  if (game.isInCheck) return GAME_SOUNDS.CHECK;

  return MOVE_SOUNDS[game.lastMove.type];
};
