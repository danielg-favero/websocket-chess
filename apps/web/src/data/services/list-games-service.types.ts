import type { GameSummary } from "@domain/models/game-summary.model";

export interface IListGamesService {
  execute: () => Promise<GameSummary[]>;
}
