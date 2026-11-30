import { IListGameRoomsService } from "./list-game-rooms-service.types";

import { IGameRoomRepository } from "../repositories/game-room-repository.types";

const MAX_GAME_ROOMS = 50;

export class ListGameRoomsService implements IListGameRoomsService {
  constructor(private gameRoomRepository: IGameRoomRepository) {}

  public async execute() {
    const gameRooms = await this.gameRoomRepository.list(MAX_GAME_ROOMS);

    return gameRooms;
  }
}
