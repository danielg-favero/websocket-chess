import type { TColorValue } from "@websocket-chess/shared";

export interface Player {
  id: string;
  userId: string;
  gameRoomId: string;
  nickname: string;
  color: { value: TColorValue };
}
