import type { GameRoom } from "@domain/models/game-room.model";

export type JoinGamePayload = {
  gameRoomId: string;
};

export interface IJoinGameService {
  execute: (payload: JoinGamePayload) => Promise<GameRoom>;
}
