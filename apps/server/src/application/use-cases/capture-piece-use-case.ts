import {
  Coordinates,
  createMessage,
  SERVER_EVENTS,
} from "@websocket-chess/shared";

import { IFindGameRoomService } from "@modules/game-room/services/find-game-room-service.types";
import { IFindGameService } from "@modules/game/services/find-game-service.types";
import { Position } from "@modules/game/domain/objects/position.object";
import { TPromotionType } from "@modules/game/value-objects/promotion";
import { IUpdateGameService } from "@modules/game/services/update-game-service.types";

import { ISocketClient } from "@transport/websocket/types";

export interface ICapturePieceUseCasePayload {
  gameRoomId: string;
  userId: string;
  from: Coordinates;
  to: Coordinates;
  promotion: TPromotionType | null;
  socketClient: ISocketClient;
}

export class CapturePieceUseCase {
  constructor(
    private findGameRoomService: IFindGameRoomService,
    private findGameService: IFindGameService,
    private updateGameService: IUpdateGameService,
  ) {}

  public async execute(payload: ICapturePieceUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const gameRoom = await this.findGameRoomService.execute({
      id: gameRoomId,
    });

    const player = gameRoom.getPlayer(userId);

    gameRoom.validateStarted();

    const game = await this.findGameService.execute({
      id: gameRoom.gameId,
    });

    game.validateTurn(player.color);
    game.capture(
      new Position(payload.from.x, payload.from.y),
      new Position(payload.to.x, payload.to.y),
      payload.promotion,
    );

    const updatedGame = await this.updateGameService.execute({ game });

    socketClient.emitToRoom(
      gameRoom.id,
      createMessage(SERVER_EVENTS.GAME_STATE, updatedGame.toJSON()),
    );
    socketClient.emitToRoom(
      gameRoom.id,
      createMessage(SERVER_EVENTS.GAME_ROOM_STATE, gameRoom.toJSON()),
    );

    return updatedGame;
  }
}
