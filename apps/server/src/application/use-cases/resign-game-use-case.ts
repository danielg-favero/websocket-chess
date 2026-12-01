import { ISocketClient } from "@transport/websocket/types";

import { GameActionUseCase } from "./game-action-use-case";

export interface IResignGameUseCasePayload {
  gameRoomId: string;
  userId: string;
  socketClient: ISocketClient;
}

export class ResignGameUseCase {
  constructor(private gameActionUseCase: GameActionUseCase) {}

  public async execute(payload: IResignGameUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const updatedGame = await this.gameActionUseCase.execute({
      gameRoomId,
      userId,
      socketClient,
      action: (game, color) => game.resign(color),
    });

    return updatedGame;
  }
}
