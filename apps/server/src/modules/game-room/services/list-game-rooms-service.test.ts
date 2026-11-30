import { CreateGameRoomService } from "./create-game-room-service";
import { ListGameRoomsService } from "./list-game-rooms-service";

import { InMemoryGameRoomRepository } from "../repositories/in-memory-game-room-repository";

describe("ListGameRoomsService", () => {
  it("Should return an empty list if there are no game rooms", async () => {
    const listGameRoomsService = new ListGameRoomsService(
      new InMemoryGameRoomRepository(),
    );

    expect(await listGameRoomsService.execute()).toEqual([]);
  });

  it("Should list the latest game rooms first, up to the limit", async () => {
    const gameRoomRepository = new InMemoryGameRoomRepository();
    const createGameRoomService = new CreateGameRoomService(gameRoomRepository);
    const listGameRoomsService = new ListGameRoomsService(gameRoomRepository);

    for (let i = 1; i <= 51; i++) {
      await createGameRoomService.execute({ gameId: String(i) });
    }

    const gameRooms = await listGameRoomsService.execute();

    expect(gameRooms).toHaveLength(50);
    expect(gameRooms[0].gameId).toEqual("51");
    expect(gameRooms[49].gameId).toEqual("2");
  });
});
