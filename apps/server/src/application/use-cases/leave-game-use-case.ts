import { createMessage, SERVER_EVENTS } from "@websocket-chess/shared";

import { IFindGameRoomService } from "@modules/game-room/services/find-game-room-service.types";
import { IUpdateGameRoomService } from "@modules/game-room/services/update-game-room-service.types";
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
  ) {}

  public async execute(payload: ILeaveGameUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const gameRoom = await this.findGameRoomService.execute({
      id: gameRoomId,
    });

    const player = gameRoom.getPlayer(userId);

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
