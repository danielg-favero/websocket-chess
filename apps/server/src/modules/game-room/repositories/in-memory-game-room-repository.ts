import { v4 as uuidv4 } from "uuid";

import { BaseInMemoryRepository } from "@shared/fakes/base-in-memory-repository";

import {
  CreateGameRoomData,
  IGameRoomRepository,
} from "./game-room-repository.types";
import { GameRoom } from "../domain/entities/game-room.entity";

export class InMemoryGameRoomRepository
  extends BaseInMemoryRepository<GameRoom>
  implements IGameRoomRepository
{
  async create({ gameId }: CreateGameRoomData): Promise<GameRoom> {
    return super.create(new GameRoom(uuidv4(), gameId));
  }

  async list(limit: number): Promise<GameRoom[]> {
    return [...this.items.values()].reverse().slice(0, limit);
  }
}
