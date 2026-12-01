import { SERVER_EVENTS } from "@websocket-chess/shared";

import { StartGameUseCase } from "./start-game-use-case";

import { Color } from "@modules/game/domain/objects/color.object";
import { InMemoryGameRepository } from "@modules/game/repositories/in-memory-game-repository";
import { CreateGameService } from "@modules/game/services/create-game-service";
import { FindGameService } from "@modules/game/services/find-game-service";
import { UpdateGameService } from "@modules/game/services/update-game-service";
import { InMemoryGameRoomRepository } from "@modules/game-room/repositories/in-memory-game-room-repository";
import { FindGameRoomService } from "@modules/game-room/services/find-game-room-service";
import { UpdateGameRoomService } from "@modules/game-room/services/update-game-room-service";
import { Player } from "@modules/player/domain/entities/player.entity";

import { createSocketClient } from "@tests/fixtures/create-socket-client";

async function setup() {
  const gameRepository = new InMemoryGameRepository();
  const gameRoomRepository = new InMemoryGameRoomRepository();

  const game = await new CreateGameService(gameRepository).execute();
  const gameRoom = await gameRoomRepository.create({ gameId: game.id });

  const white = new Player("1", "1", gameRoom.id, "white", new Color("WHITE"));
  const black = new Player("2", "2", gameRoom.id, "black", new Color("BLACK"));
  gameRoom.addPlayer(white);
  gameRoom.addPlayer(black);

  const startGameUseCase = new StartGameUseCase(
    new FindGameRoomService(gameRoomRepository),
    new UpdateGameRoomService(gameRoomRepository),
    new FindGameService(gameRepository),
    new UpdateGameService(gameRepository),
  );

  const socketClient = createSocketClient("1");
  const start = (userId = "1") =>
    startGameUseCase.execute({ gameRoomId: gameRoom.id, userId, socketClient });
  const findGame = () => gameRepository.find(game.id);

  return { gameRoom, black, socketClient, start, findGame };
}

describe("StartGameUseCase", () => {
  it("Should start the game and the game room", async () => {
    const { start, findGame } = await setup();

    const gameRoom = await start();

    expect(gameRoom.status).toBe("STARTED");
    expect((await findGame())?.status).toBe("PLAYING");
  });

  it("Should send the started game and game room to the players", async () => {
    const { gameRoom, socketClient, start } = await setup();

    await start();

    expect(socketClient.emitToRoom).toHaveBeenCalledWith(gameRoom.id, {
      type: SERVER_EVENTS.GAME_STATE,
      payload: expect.objectContaining({ status: "PLAYING" }),
    });
    expect(socketClient.emitToRoom).toHaveBeenCalledWith(gameRoom.id, {
      type: SERVER_EVENTS.GAME_ROOM_STATE,
      payload: expect.objectContaining({ status: "STARTED" }),
    });
  });

  it("Should throw an error if the game already started", async () => {
    const { start } = await setup();

    await start();

    await expect(start()).rejects.toThrow("Game already started");
  });

  it("Should not start the game if a player is missing", async () => {
    const { gameRoom, black, start, findGame } = await setup();
    gameRoom.removePlayer(black);

    await expect(start()).rejects.toThrow("Black player not found");
    expect((await findGame())?.status).toBe("NOT_STARTED");
  });

  it("Should not start the game if the user is not a player", async () => {
    const { start, findGame } = await setup();

    await expect(start("3")).rejects.toThrow(
      "User is not a player of this gameroom",
    );
    expect((await findGame())?.status).toBe("NOT_STARTED");
  });
});
