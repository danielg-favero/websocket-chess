import type { TColorValue, TGameRoomStatus } from "@websocket-chess/shared";

import type { Player } from "./player.model";

export interface GameSummary {
  id: string;
  status: TGameRoomStatus;
  isFull: boolean;
  players: Record<TColorValue, Player | null>;
}
