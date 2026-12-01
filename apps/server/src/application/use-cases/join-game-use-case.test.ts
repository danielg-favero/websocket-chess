import { ERROR_MESSAGES } from "@websocket-chess/shared";

import { CreateGameUseCase } from "./create-game-use-case";
import { JoinGameUseCase } from "./join-game-use-case";
import { LeaveGameUseCase } from "./leave-game-use-case";

import { User } from "@modules/auth/domain/entities/user.entity";
import { Password } from "@modules/auth/domain/objects/password.object";

import { InMemoryGameRepository } from "@modules/game/repositories/in-memory-game-repository";
import { InMemoryGameRoomRepository } from "@modules/game-room/repositories/in-memory-game-room-repository";
import { InMemoryPlayerRepository } from "@modules/player/repositories/in-memory-player-repository";

import { CreateGameService } from "@modules/game/services/create-game-service";
import { FindGameService } from "@modules/game/services/find-game-service";
import { UpdateGameService } from "@modules/game/services/update-game-service";
import { CreateGameRoomService } from "@modules/game-room/services/create-game-room-service";
import { FindGameRoomService } from "@modules/game-room/services/find-game-room-service";
import { UpdateGameRoomService } from "@modules/game-room/services/update-game-room-service";
import { CreatePlayerService } from "@modules/player/services/create-player-service";
import { DeletePlayerService } from "@modules/player/services/delete-player-service";

const gameRepository = new InMemoryGameRepository();
const gameRoomRepository = new InMemoryGameRoomRepository();
const playerRepository = new InMemoryPlayerRepository();

const findGameRoomService = new FindGameRoomService(gameRoomRepository);
const updateGameRoomService = new UpdateGameRoomService(gameRoomRepository);

const createGameUseCase = new CreateGameUseCase(
  new CreateGameRoomService(gameRoomRepository),
  new CreateGameService(gameRepository),
);

const joinGameUseCase = new JoinGameUseCase(
  findGameRoomService,
  updateGameRoomService,
  new CreatePlayerService(playerRepository),
);

const leaveGameUseCase = new LeaveGameUseCase(
  findGameRoomService,
  updateGameRoomService,
  new DeletePlayerService(playerRepository),
  new FindGameService(gameRepository),
  new UpdateGameService(gameRepository),
);

const createUser = (id: string) =>
  new User(id, `user-${id}`, new Password("hash"));

const createSocketClient = (user: User) => ({
  clientId: "1",
  token: "token",
  user,
  emit: jest.fn(),
  emitToRoom: jest.fn(),
  joinRoom: jest.fn(),
  leaveRoom: jest.fn(),
  sendToClient: jest.fn(),
  send: jest.fn(),
  receive: jest.fn(),
  disconnect: jest.fn(),
});

describe("JoinGameUseCase", () => {
  const white = createUser("1");
  const black = createUser("2");
  let gameRoomId: string;

  const leave = (user: User) =>
    leaveGameUseCase.execute({
      gameRoomId,
      userId: user.id,
      socketClient: createSocketClient(user),
    });

  beforeEach(async () => {
    const gameRoom = await createGameUseCase.execute();

    gameRoomId = gameRoom.id;
  });

  it("Should add white player to a game", async () => {
    const gameRoom = await joinGameUseCase.execute({ gameRoomId, user: white });

    expect(gameRoom.whitePlayer?.userId).toEqual(white.id);
    expect(gameRoom.whitePlayer?.nickname).toEqual(white.nickname);
    expect(gameRoom.blackPlayer).toBeNull();
    expect(gameRoom.isFull).toBeFalsy();
    expect(gameRoom.status).toEqual("WAITING_OPPONENT");
  });

  it("Should add black player to a game", async () => {
    await joinGameUseCase.execute({ gameRoomId, user: white });

    const gameRoom = await joinGameUseCase.execute({ gameRoomId, user: black });

    expect(gameRoom.whitePlayer?.userId).toEqual(white.id);
    expect(gameRoom.blackPlayer?.userId).toEqual(black.id);
    expect(gameRoom.isFull).toBeTruthy();
    expect(gameRoom.status).toEqual("WAITING_GAME_START");
  });

  it("Should throw an error if the game room is full", async () => {
    await joinGameUseCase.execute({ gameRoomId, user: white });
    await joinGameUseCase.execute({ gameRoomId, user: black });

    await expect(
      joinGameUseCase.execute({ gameRoomId, user: createUser("3") }),
    ).rejects.toThrow(ERROR_MESSAGES.GAME_ROOM_FULL);
  });

  it("Should throw an error if the user is already a player", async () => {
    await joinGameUseCase.execute({ gameRoomId, user: white });

    await expect(
      joinGameUseCase.execute({ gameRoomId, user: white }),
    ).rejects.toThrow("User is already a player of this gameroom");
  });

  it("Should delete the player when the user leaves", async () => {
    const { whitePlayer } = await joinGameUseCase.execute({
      gameRoomId,
      user: white,
    });

    const gameRoom = await leave(white);

    expect(await playerRepository.find(whitePlayer!.id)).toBeNull();
    expect(gameRoom.whitePlayer).toBeNull();
    expect(gameRoom.status).toEqual("CREATED");
  });

  it("Should finish a started game when a player leaves", async () => {
    await joinGameUseCase.execute({ gameRoomId, user: white });

    const gameRoom = await joinGameUseCase.execute({ gameRoomId, user: black });

    gameRoom.startGame();

    expect((await leave(black)).status).toEqual("FINISHED");
    await expect(
      joinGameUseCase.execute({ gameRoomId, user: createUser("3") }),
    ).rejects.toThrow("Game room is finished");
  });

  it("Should resign the game when a player leaves", async () => {
    await joinGameUseCase.execute({ gameRoomId, user: white });

    const gameRoom = await joinGameUseCase.execute({ gameRoomId, user: black });
    const game = await gameRepository.find(gameRoom.gameId);
    gameRoom.startGame();
    game?.start();

    await leave(black);

    const resignedGame = await gameRepository.find(gameRoom.gameId);

    expect(resignedGame?.status).toEqual("RESIGNED");
    expect(resignedGame?.winner?.value).toEqual("WHITE");
  });

  it("Should not resign a game that was not started", async () => {
    const gameRoom = await joinGameUseCase.execute({ gameRoomId, user: white });

    await leave(white);

    expect((await gameRepository.find(gameRoom.gameId))?.status).toEqual(
      "NOT_STARTED",
    );
  });

  it("Should throw an error if a user that is not a player leaves", async () => {
    await expect(leave(white)).rejects.toThrow(
      "User is not a player of this gameroom",
    );
  });
});
