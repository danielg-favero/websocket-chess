import { createMessage, SERVER_EVENTS } from "@websocket-chess/shared";

import { IFindGameRoomService } from "@modules/game-room/services/find-game-room-service.types";
import { IUpdateGameRoomService } from "@modules/game-room/services/update-game-room-service.types";
import { Game } from "@modules/game/domain/entities/game.entity";
import { Color } from "@modules/game/domain/objects/color.object";
import { IFindGameService } from "@modules/game/services/find-game-service.types";
import { IUpdateGameService } from "@modules/game/services/update-game-service.types";

import { ISocketClient } from "@transport/websocket/types";

export interface IGameActionUseCasePayload {
  gameRoomId: string;
  userId: string;
  socketClient: ISocketClient;
  action: (game: Game, color: Color) => void;
}

export class GameActionUseCase {
  constructor(
    private findGameRoomService: IFindGameRoomService,
    private updateGameRoomService: IUpdateGameRoomService,
    private findGameService: IFindGameService,
    private updateGameService: IUpdateGameService,
  ) {}

  public async execute(payload: IGameActionUseCasePayload) {
    const { gameRoomId, userId, socketClient, action } = payload;

    const gameRoom = await this.findGameRoomService.execute({
      id: gameRoomId,
    });

    const player = gameRoom.getPlayer(userId);

    gameRoom.validateStarted();

    const game = await this.findGameService.execute({
      id: gameRoom.gameId,
    });

    action(game, player.color);

    const updatedGame = await this.updateGameService.execute({ game });

    if (updatedGame.isFinished()) {
      gameRoom.finish();

      await this.updateGameRoomService.execute({ gameRoom });
    }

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
