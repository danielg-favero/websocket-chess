import { IFindGameRoomService } from "@modules/game-room/services/find-game-room-service.types";
import { IUpdateGameRoomService } from "@modules/game-room/services/update-game-room-service.types";

import { IFindGameService } from "@modules/game/services/find-game-service.types";
import { IUpdateGameService } from "@modules/game/services/update-game-service.types";

import { ISocketClient } from "@transport/websocket/types";
import { createMessage, SERVER_EVENTS } from "@websocket-chess/shared";

export interface IStartGameUseCasePayload {
  gameRoomId: string;
  userId: string;
  socketClient: ISocketClient;
}

export class StartGameUseCase {
  constructor(
    private findGameRoomService: IFindGameRoomService,
    private updateGameRoomService: IUpdateGameRoomService,
    private findGameService: IFindGameService,
    private updateGameService: IUpdateGameService,
  ) {}

  public async execute(payload: IStartGameUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const gameRoom = await this.findGameRoomService.execute({
      id: gameRoomId,
    });

    gameRoom.getPlayer(userId);
    gameRoom.startGame();

    const game = await this.findGameService.execute({
      id: gameRoom.gameId,
    });

    game.start();

    const updatedGame = await this.updateGameService.execute({ game });

    const updatedGameRoom = await this.updateGameRoomService.execute({
      gameRoom,
    });

    socketClient.emitToRoom(
      gameRoom.id,
      createMessage(SERVER_EVENTS.GAME_STATE, updatedGame.toJSON()),
    );
    socketClient.emitToRoom(
      gameRoom.id,
      createMessage(SERVER_EVENTS.GAME_ROOM_STATE, gameRoom.toJSON()),
    );

    return updatedGameRoom;
  }
}
