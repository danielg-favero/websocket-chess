import { ISocketClient } from "@transport/websocket/types";

import { GameActionUseCase } from "./game-action-use-case";

export interface IOfferDrawUseCasePayload {
  gameRoomId: string;
  userId: string;
  socketClient: ISocketClient;
}

export class OfferDrawUseCase {
  constructor(private gameActionUseCase: GameActionUseCase) {}

  public async execute(payload: IOfferDrawUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const updatedGame = await this.gameActionUseCase.execute({
      gameRoomId,
      userId,
      socketClient,
      action: (game, color) => game.offerDraw(color),
    });

    return updatedGame;
  }
}
