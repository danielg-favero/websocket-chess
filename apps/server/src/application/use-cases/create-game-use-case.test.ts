import { InMemoryGameRepository } from "@modules/game/repositories/in-memory-game-repository";
import { InMemoryGameRoomRepository } from "@modules/game-room/repositories/in-memory-game-room-repository";

import { CreateGameUseCase } from "./create-game-use-case";
import { CreateGameService } from "@modules/game/services/create-game-service";
import { CreateGameRoomService } from "@modules/game-room/services/create-game-room-service";

describe("CreateGameUseCase", () => {
  it("Should create a new game", async () => {
    const gameRoomRepository = new InMemoryGameRoomRepository();
    const gameRepository = new InMemoryGameRepository();

    const createGameRoomService = new CreateGameRoomService(gameRoomRepository);
    const createGameService = new CreateGameService(gameRepository);

    const createGameUseCase = new CreateGameUseCase(
      createGameRoomService,
      createGameService,
    );

    const gameRoom = await createGameUseCase.execute();

    expect(await gameRepository.find(gameRoom.gameId)).not.toBeNull();
    expect(gameRoom.status).toEqual("CREATED");
  });
});
