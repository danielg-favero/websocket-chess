import { ICreateGameRoomService } from "./create-game-room-service.types";

import { IGameRoomRepository } from "../repositories/game-room-repository.types";
import { ICreateGameRoomDTO } from "../dtos/create-game-room.dto";

export class CreateGameRoomService implements ICreateGameRoomService {
  constructor(private gameRoomRepository: IGameRoomRepository) {}

  public async execute({ gameId }: ICreateGameRoomDTO) {
    const createdGameRoom = await this.gameRoomRepository.create({ gameId });

    return createdGameRoom;
  }
}
