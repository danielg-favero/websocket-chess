import { ICreateGameService } from "./create-game-service.types";

import { IGameRepository } from "../repositories/game-repository.types";
import { Game } from "../domain/entities/game.entity";

export class CreateGameService implements ICreateGameService {
  constructor(private gameRepository: IGameRepository) {}

  public async execute() {
    const game = await this.gameRepository.create(Game.createInitialState());

    return game;
  }
}
