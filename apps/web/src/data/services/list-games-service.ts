import { HTTPMethod, type IHTTPClient } from "@infra/http/types";

import type { IListGamesService } from "./list-games-service.types";

import type { GameSummary } from "@domain/models/game-summary.model";

export class ListGamesService implements IListGamesService {
  constructor(private httpClient: IHTTPClient) {}

  async execute(): Promise<GameSummary[]> {
    const response = await this.httpClient.sendRequest<GameSummary[]>({
      endpoint: "/game",
      method: HTTPMethod.GET,
    });

    return response.data;
  }
}
