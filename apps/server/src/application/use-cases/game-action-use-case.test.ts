import { SERVER_EVENTS } from "@websocket-chess/shared";

import { AcceptDrawUseCase } from "./accept-draw-use-case";
import { DeclineDrawUseCase } from "./decline-draw-use-case";
import { GameActionUseCase } from "./game-action-use-case";
import { OfferDrawUseCase } from "./offer-draw-use-case";
import { ResignGameUseCase } from "./resign-game-use-case";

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

const WHITE_ID = "1";
const BLACK_ID = "2";

async function setup() {
  const gameRepository = new InMemoryGameRepository();
  const gameRoomRepository = new InMemoryGameRoomRepository();

  const game = await new CreateGameService(gameRepository).execute();
  const gameRoom = await gameRoomRepository.create({ gameId: game.id });

  gameRoom.addPlayer(
    new Player("1", WHITE_ID, gameRoom.id, "white", new Color("WHITE")),
  );
  gameRoom.addPlayer(
    new Player("2", BLACK_ID, gameRoom.id, "black", new Color("BLACK")),
  );

  const gameActionUseCase = new GameActionUseCase(
    new FindGameRoomService(gameRoomRepository),
    new UpdateGameRoomService(gameRoomRepository),
    new FindGameService(gameRepository),
    new UpdateGameService(gameRepository),
  );

  const socketClient = createSocketClient(WHITE_ID);
  const createPayload = (userId: string) => ({
    gameRoomId: gameRoom.id,
    userId,
    socketClient,
  });

  return {
    game,
    gameRoom,
    socketClient,
    resign: (userId: string) =>
      new ResignGameUseCase(gameActionUseCase).execute(createPayload(userId)),
    offerDraw: (userId: string) =>
      new OfferDrawUseCase(gameActionUseCase).execute(createPayload(userId)),
    acceptDraw: (userId: string) =>
      new AcceptDrawUseCase(gameActionUseCase).execute(createPayload(userId)),
    declineDraw: (userId: string) =>
      new DeclineDrawUseCase(gameActionUseCase).execute(createPayload(userId)),
  };
}

async function setupStarted() {
  const context = await setup();
  context.gameRoom.startGame();
  context.game.start();

  return context;
}

describe("GameActionUseCase", () => {
  it("Should throw an error if the user is not a player", async () => {
    const { resign } = await setupStarted();

    await expect(resign("3")).rejects.toThrow(
      "User is not a player of this gameroom",
    );
  });

  it("Should throw an error if the game room was not started", async () => {
    const { resign } = await setup();

    await expect(resign(WHITE_ID)).rejects.toThrow("Game room not started");
  });

  it("Should keep the game room started if the game is not finished", async () => {
    const { gameRoom, offerDraw } = await setupStarted();

    await offerDraw(WHITE_ID);

    expect(gameRoom.status).toBe("STARTED");
  });

  it("Should finish the game room and notify the players", async () => {
    const { gameRoom, socketClient, resign } = await setupStarted();

    await resign(WHITE_ID);

    expect(gameRoom.status).toBe("FINISHED");
    expect(socketClient.emitToRoom).toHaveBeenCalledWith(gameRoom.id, {
      type: SERVER_EVENTS.GAME_STATE,
      payload: expect.objectContaining({
        status: "RESIGNED",
        winner: { value: "BLACK" },
      }),
    });
    expect(socketClient.emitToRoom).toHaveBeenCalledWith(gameRoom.id, {
      type: SERVER_EVENTS.GAME_ROOM_STATE,
      payload: expect.objectContaining({ status: "FINISHED" }),
    });
  });
});

describe("ResignGameUseCase", () => {
  it("Should let a player resign on the turn of the opponent", async () => {
    const { resign } = await setupStarted();

    const game = await resign(BLACK_ID);

    expect(game.status).toBe("RESIGNED");
    expect(game.winner?.value).toBe("WHITE");
  });
});

describe("OfferDrawUseCase", () => {
  it("Should offer a draw", async () => {
    const { offerDraw } = await setupStarted();

    const game = await offerDraw(BLACK_ID);

    expect(game.drawOfferedBy?.value).toBe("BLACK");
  });
});

describe("AcceptDrawUseCase", () => {
  it("Should draw the game", async () => {
    const { offerDraw, acceptDraw } = await setupStarted();
    await offerDraw(WHITE_ID);

    const game = await acceptDraw(BLACK_ID);

    expect(game.status).toBe("DRAW");
  });

  it("Should throw an error for the player that offered", async () => {
    const { offerDraw, acceptDraw } = await setupStarted();
    await offerDraw(WHITE_ID);

    await expect(acceptDraw(WHITE_ID)).rejects.toThrow(
      "Opponent did not offer a draw",
    );
  });
});

describe("DeclineDrawUseCase", () => {
  it("Should decline the draw", async () => {
    const { offerDraw, declineDraw } = await setupStarted();
    await offerDraw(WHITE_ID);

    const game = await declineDraw(BLACK_ID);

    expect(game.status).toBe("PLAYING");
    expect(game.drawOfferedBy).toBeNull();
  });
});
