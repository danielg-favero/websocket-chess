import { Coordinates } from "@websocket-chess/shared";

import { Position } from "@modules/game/domain/objects/position.object";
import { TPromotionType } from "@modules/game/value-objects/promotion";

import { ISocketClient } from "@transport/websocket/types";

import { GameActionUseCase } from "./game-action-use-case";

export interface IMovePieceUseCasePayload {
  gameRoomId: string;
  userId: string;
  from: Coordinates;
  to: Coordinates;
  promotion: TPromotionType | null;
  socketClient: ISocketClient;
}

export class MovePieceUseCase {
  constructor(private gameActionUseCase: GameActionUseCase) {}

  public async execute(payload: IMovePieceUseCasePayload) {
    const { gameRoomId, userId, from, to, promotion, socketClient } = payload;

    const updatedGame = await this.gameActionUseCase.execute({
      gameRoomId,
      userId,
      socketClient,
      action: (game, color) => {
        game.validateTurn(color);
        game.move(
          new Position(from.x, from.y),
          new Position(to.x, to.y),
          promotion,
        );
      },
    });

    return updatedGame;
  }
}
