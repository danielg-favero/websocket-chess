import { ISocketClient } from "@transport/websocket/types";

import { GameActionUseCase } from "./game-action-use-case";

export interface IDeclineDrawUseCasePayload {
  gameRoomId: string;
  userId: string;
  socketClient: ISocketClient;
}

export class DeclineDrawUseCase {
  constructor(private gameActionUseCase: GameActionUseCase) {}

  public async execute(payload: IDeclineDrawUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const updatedGame = await this.gameActionUseCase.execute({
      gameRoomId,
      userId,
      socketClient,
      action: (game, color) => game.declineDraw(color),
    });

    return updatedGame;
  }
}
