import { createMessage, SERVER_EVENTS } from "@websocket-chess/shared";

import { IFindGameRoomService } from "@modules/game-room/services/find-game-room-service.types";
import { IFindGameService } from "@modules/game/services/find-game-service.types";

import { ISocketClient } from "@transport/websocket/types";

export interface IJoinSocketRoomUseCasePayload {
  gameRoomId: string;
  userId: string;
  socketClient: ISocketClient;
}

export class JoinSocketRoomUseCase {
  constructor(
    private findGameRoomService: IFindGameRoomService,
    private findGameService: IFindGameService,
  ) {}

  public async execute(payload: IJoinSocketRoomUseCasePayload) {
    const { gameRoomId, userId, socketClient } = payload;

    const gameRoom = await this.findGameRoomService.execute({
      id: gameRoomId,
    });

    const player = gameRoom.getPlayer(userId);

    const game = await this.findGameService.execute({
      id: gameRoom.gameId,
    });

    socketClient.joinRoom(gameRoom.id);
    socketClient.emitToRoom(
      gameRoom.id,
      createMessage(SERVER_EVENTS.GAME_STATE, game.toJSON()),
    );
    socketClient.emitToRoom(
      gameRoom.id,
      createMessage(SERVER_EVENTS.GAME_ROOM_STATE, gameRoom.toJSON()),
    );
    socketClient.sendToClient(
      createMessage(SERVER_EVENTS.PLAYER_STATE, player.toJSON()),
    );

    return game;
  }
}
