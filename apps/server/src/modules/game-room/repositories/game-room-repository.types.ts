import { GameRoom } from "../domain/entities/game-room.entity";

export type CreateGameRoomData = Pick<GameRoom, "gameId">;

export interface IGameRoomRepository {
  create(data: CreateGameRoomData): Promise<GameRoom>;
  find(id: string): Promise<GameRoom | null>;
  update(id: string, gameRoom: GameRoom): Promise<GameRoom | null>;
}
