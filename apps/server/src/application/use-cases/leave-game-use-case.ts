import { createMessage, SERVER_EVENTS } from "@websocket-chess/shared";

import { IFindGameRoomService } from "@modules/game-room/services/find-game-room-service.types";
import { IUpdateGameRoomService } from "@modules/game-room/services/update-game-room-service.types";
import { IFindGameService } from "@modules/game/services/find-game-service.types";
import { IUpdateGameService } from "@modules/game/services/update-game-service.types";
import { IDeletePlayerService } from "@modules/player/services/delete-player-service.types";

import { ISocketClient } from "@transport/websocket/types";

export interface ILeaveGameUseCasePayload {
  gameRoomId: string;
  userId: string;
  socketClient: ISocketClient;
}

export class LeaveGameUseCase {
  constructor(
    private findGameRoomService: IFindGameRoomService,
    private updateGameRoomService: IUpdateGameRoomService,
    private deletePlayerService: IDeletePlayerService,
    private findGameService: IFindGameService,
    private updateGameService: IUpdateGameService,
  ) {}

  public async execute(payload: ILeaveGameUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const gameRoom = await this.findGameRoomService.execute({
      id: gameRoomId,
    });

    const player = gameRoom.getPlayer(userId);

    const game = await this.findGameService.execute({
      id: gameRoom.gameId,
    });

    if (game.status === "PLAYING") {
      game.resign(player.color);

      const updatedGame = await this.updateGameService.execute({ game });

      socketClient.emitToRoom(
        gameRoom.id,
        createMessage(SERVER_EVENTS.GAME_STATE, updatedGame.toJSON()),
      );
    }

    await this.deletePlayerService.execute({ id: player.id });

    gameRoom.removePlayer(player);

    const updatedGameRoom = await this.updateGameRoomService.execute({
      gameRoom,
    });

    socketClient.emitToRoom(
      gameRoom.id,
      createMessage(SERVER_EVENTS.GAME_ROOM_STATE, updatedGameRoom.toJSON()),
    );
    socketClient.leaveRoom(gameRoom.id);

    return updatedGameRoom;
  }
}
