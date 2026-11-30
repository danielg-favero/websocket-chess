import { IDeletePlayerService } from "./delete-player-service.types";

import { IPlayerRepository } from "../repositories/player-repository.types";
import { IDeletePlayerDTO } from "../dtos/delete-player.dto";

export class DeletePlayerService implements IDeletePlayerService {
  constructor(private playerRepository: IPlayerRepository) {}

  public async execute({ id }: IDeletePlayerDTO) {
    await this.playerRepository.delete(id);
  }
}
