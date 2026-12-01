import { ISocketClient } from "@transport/websocket/types";

import { GameActionUseCase } from "./game-action-use-case";

export interface IAcceptDrawUseCasePayload {
  gameRoomId: string;
  userId: string;
  socketClient: ISocketClient;
}

export class AcceptDrawUseCase {
  constructor(private gameActionUseCase: GameActionUseCase) {}

  public async execute(payload: IAcceptDrawUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const updatedGame = await this.gameActionUseCase.execute({
      gameRoomId,
      userId,
      socketClient,
      action: (game, color) => game.acceptDraw(color),
    });

    return updatedGame;
  }
}
