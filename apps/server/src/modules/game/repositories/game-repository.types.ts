import { Game, IGameState } from "../domain/entities/game.entity";

export interface IGameRepository {
  create(state: IGameState): Promise<Game>;
  find(id: string): Promise<Game | null>;
  update(id: string, game: Game): Promise<Game | null>;
}
