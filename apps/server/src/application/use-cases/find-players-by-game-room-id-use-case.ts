import { IFindGameRoomService } from "@modules/game-room/services/find-game-room-service.types";

export interface IFindPlayersByGameRoomIdUseCasePayload {
  gameRoomId: string;
}

export class FindPlayersByGameRoomIdUseCase {
  constructor(private findGameRoomService: IFindGameRoomService) {}

  public async execute(payload: IFindPlayersByGameRoomIdUseCasePayload) {
    const { gameRoomId } = payload;

    const gameRoom = await this.findGameRoomService.execute({
      id: gameRoomId,
    });

    return { WHITE: gameRoom.whitePlayer, BLACK: gameRoom.blackPlayer };
  }
}
