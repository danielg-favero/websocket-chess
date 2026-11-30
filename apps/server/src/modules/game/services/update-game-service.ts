import { IGameRepository } from "../repositories/game-repository.types";
import { GameConflictError } from "../domain/errors/game-conflict";
import { IUpdateGameDTO } from "../dtos/update-game.dto";
import { IUpdateGameService } from "./update-game-service.types";

export class UpdateGameService implements IUpdateGameService {
  constructor(private gameRepository: IGameRepository) {}

  public async execute({ game }: IUpdateGameDTO) {
    const updatedGame = await this.gameRepository.update(game.id, game);

    if (!updatedGame) {
      throw new GameConflictError();
    }

    return updatedGame;
  }
}
