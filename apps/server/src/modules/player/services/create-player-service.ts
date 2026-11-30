import { Color } from "@modules/game/domain/objects/color.object";

import { IPlayerRepository } from "../repositories/player-repository.types";
import { PlayerSlotUnavailableError } from "../domain/errors/player-slot-unavailable";
import { ICreatePlayerService } from "./create-player-service.types";
import { ICreatePlayerDTO } from "../dtos/create-player.dto";

export class CreatePlayerService implements ICreatePlayerService {
  constructor(private playerRepository: IPlayerRepository) {}

  public async execute({
    userId,
    gameRoomId,
    nickname,
    color,
  }: ICreatePlayerDTO) {
    const createdPlayer = await this.playerRepository.create({
      userId,
      gameRoomId,
      nickname,
      color: new Color(color),
    });

    if (!createdPlayer) {
      throw new PlayerSlotUnavailableError();
    }

    return createdPlayer;
  }
}
