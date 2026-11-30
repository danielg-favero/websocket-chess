import { v4 as uuidv4 } from "uuid";

import { IGameRepository } from "./game-repository.types";
import { Game, IGameState } from "../domain/entities/game.entity";

export class InMemoryGameRepository implements IGameRepository {
  private items: Map<string, Game> = new Map();

  async create(state: IGameState): Promise<Game> {
    const game = new Game(uuidv4(), state);

    this.items.set(game.id, game);

    return game;
  }

  async find(id: string): Promise<Game | null> {
    return this.items.get(id) ?? null;
  }

  async update(id: string, game: Game): Promise<Game | null> {
    const current = await this.find(id);

    if (!current || current.version !== game.version) {
      return null;
    }

    const updatedGame = new Game(id, { ...game, version: game.version + 1 });

    this.items.set(id, updatedGame);

    return updatedGame;
  }
}
