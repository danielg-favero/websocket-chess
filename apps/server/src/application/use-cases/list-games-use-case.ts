import { IListGameRoomsService } from "@modules/game-room/services/list-game-rooms-service.types";

export class ListGamesUseCase {
  constructor(private listGameRoomsService: IListGameRoomsService) {}

  public async execute() {
    const gameRooms = await this.listGameRoomsService.execute();

    return gameRooms.map((gameRoom) => ({
      id: gameRoom.id,
      status: gameRoom.status,
      isFull: gameRoom.isFull,
      players: {
        WHITE: gameRoom.whitePlayer,
        BLACK: gameRoom.blackPlayer,
      },
    }));
  }
}
