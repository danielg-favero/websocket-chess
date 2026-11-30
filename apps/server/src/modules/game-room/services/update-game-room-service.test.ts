import { Color } from "@modules/game/domain/objects/color.object";
import { Player } from "@modules/player/domain/entities/player.entity";

import { CreateGameRoomService } from "./create-game-room-service";
import { UpdateGameRoomService } from "./update-game-room-service";

import { InMemoryGameRoomRepository } from "../repositories/in-memory-game-room-repository";
import { GameRoom } from "../domain/entities/game-room.entity";

describe("UpdateGameRoomService", () => {
  it("Should update a game room", async () => {
    const gameRoomRepository = new InMemoryGameRoomRepository();

    const createGameRoomService = new CreateGameRoomService(gameRoomRepository);
    const updateGameRoomService = new UpdateGameRoomService(gameRoomRepository);

    const gameRoom = await createGameRoomService.execute({ gameId: "2" });

    gameRoom.addPlayer(
      new Player("1", "u1", gameRoom.id, "a", new Color("WHITE")),
    );
    gameRoom.addPlayer(
      new Player("2", "u2", gameRoom.id, "b", new Color("BLACK")),
    );

    const updatedGameRoom = await updateGameRoomService.execute({ gameRoom });

    expect(updatedGameRoom.toJSON()).toEqual({
      id: gameRoom.id,
      gameId: "2",
      whitePlayerId: "1",
      blackPlayerId: "2",
      isFull: true,
      status: "WAITING_GAME_START",
    });
  });

  it("Should throw an error if the game room is not found", async () => {
    const gameRoomRepository = new InMemoryGameRoomRepository();
    const updateGameRoomService = new UpdateGameRoomService(gameRoomRepository);

    const gameRoom = new GameRoom("1", "2");

    await expect(updateGameRoomService.execute({ gameRoom })).rejects.toThrow(
      "GameRoom 1 not found",
    );
  });
});
