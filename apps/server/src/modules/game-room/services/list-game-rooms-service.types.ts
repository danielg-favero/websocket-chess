import { GameRoom } from "../domain/entities/game-room.entity";

export interface IListGameRoomsService {
  execute(): Promise<GameRoom[]>;
}
