import { User } from "@modules/auth/domain/entities/user.entity";
import { PlayerAlreadyInGameRoomError } from "@modules/game-room/domain/errors/player-already-in-game-room";
import { IFindGameRoomService } from "@modules/game-room/services/find-game-room-service.types";
import { IUpdateGameRoomService } from "@modules/game-room/services/update-game-room-service.types";
import { ICreatePlayerService } from "@modules/player/services/create-player-service.types";

export interface IJoinGameUseCasePayload {
  gameRoomId: string;
  user: User;
}

export class JoinGameUseCase {
  constructor(
    private findGameRoomService: IFindGameRoomService,
    private updateGameRoomService: IUpdateGameRoomService,
    private createPlayerService: ICreatePlayerService,
  ) {}

  public async execute(payload: IJoinGameUseCasePayload) {
    const { gameRoomId, user } = payload;

    const gameRoom = await this.findGameRoomService.execute({
      id: gameRoomId,
    });

    if (gameRoom.hasPlayer(user.id)) {
      throw new PlayerAlreadyInGameRoomError();
    }

    const player = await this.createPlayerService.execute({
      userId: user.id,
      gameRoomId: gameRoom.id,
      nickname: user.nickname,
      color: gameRoom.getAvailableColor().value,
    });

    gameRoom.addPlayer(player);

    const updatedGameRoom = await this.updateGameRoomService.execute({
      gameRoom,
    });

    return updatedGameRoom;
  }
}
