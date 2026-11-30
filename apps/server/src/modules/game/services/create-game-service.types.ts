import { Game } from "../domain/entities/game.entity";

export interface ICreateGameService {
  execute(): Promise<Game>;
}
