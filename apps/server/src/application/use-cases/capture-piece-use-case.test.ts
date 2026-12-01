import { ICapturePieceUseCasePayload, CapturePieceUseCase } from "./capture-piece-use-case";
import { GameActionUseCase } from "./game-action-use-case";

import { Color } from "@modules/game/domain/objects/color.object";
import { Pawn } from "@modules/game/domain/objects/pieces/pawn.object";
import { Position } from "@modules/game/domain/objects/position.object";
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
  game.board.placePieceAt(
    new Pawn(new Color("BLACK")),
    new Position(3, 5),
  );

  const capturePieceUseCase = new CapturePieceUseCase(
    new GameActionUseCase(
      new FindGameRoomService(gameRoomRepository),
      new UpdateGameRoomService(gameRoomRepository),
      new FindGameService(gameRepository),
      new UpdateGameService(gameRepository),
    ),
  );

  const capture = (payload: Partial<ICapturePieceUseCasePayload> = {}) =>
    capturePieceUseCase.execute({
      gameRoomId: gameRoom.id,
      userId: "1",
      from: { x: 4, y: 6 },
      to: { x: 3, y: 5 },
      promotion: null,
      socketClient: createSocketClient("1"),
      ...payload,
    });

  return { game, gameRoom, black, capture };
}

describe("CapturePieceUseCase", () => {
  it("Should capture a piece in a started game", async () => {
    const { game, gameRoom, capture } = await setup();
    gameRoom.startGame();
    game.start();

    const updatedGame = await capture();

    expect(updatedGame.turn.isBlack()).toBe(true);
    expect(updatedGame.version).toBe(1);
  });

  it("Should promote a pawn to the chosen piece", async () => {
    const { game, gameRoom, capture } = await setup();
    gameRoom.startGame();
    game.start();
    game.board.placePieceAt(new Pawn(new Color("WHITE")), new Position(4, 1));

    const { board } = await capture({
      from: { x: 4, y: 1 },
      to: { x: 5, y: 0 },
      promotion: "KNIGHT",
    });

    expect(board.getPieceAt(new Position(5, 0))?.type).toBe("KNIGHT");
  });

  it("Should throw an error if the game room was not started", async () => {
    const { capture } = await setup();

    await expect(capture()).rejects.toThrow("Game room not started");
  });

  it("Should throw an error if the game was not started", async () => {
    const { gameRoom, capture } = await setup();
    gameRoom.startGame();

    await expect(capture()).rejects.toThrow("Game not started");
  });

  it("Should throw an error if the game is finished", async () => {
    const { game, gameRoom, capture } = await setup();
    gameRoom.startGame();
    game.status = "CHECKMATE";

    await expect(capture()).rejects.toThrow("Game is finished");
  });

  it("Should throw an error after the opponent leaves", async () => {
    const { game, gameRoom, black, capture } = await setup();
    gameRoom.startGame();
    game.start();
    gameRoom.removePlayer(black);

    await expect(capture()).rejects.toThrow("Game room is finished");
  });
});
