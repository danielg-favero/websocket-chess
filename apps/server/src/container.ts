import { env } from "@config/env";

import { prisma } from "@lib/prisma";

import { CreateGameUseCase } from "@application/use-cases/create-game-use-case";
import { JoinGameUseCase } from "@application/use-cases/join-game-use-case";
import { LeaveGameUseCase } from "@application/use-cases/leave-game-use-case";
import { StartGameUseCase } from "@application/use-cases/start-game-use-case";
import { FindGameUseCase } from "@application/use-cases/find-game-use-case";
import { JoinSocketRoomUseCase } from "@application/use-cases/join-socket-room-use-case";
import { GameActionUseCase } from "@application/use-cases/game-action-use-case";
import { MovePieceUseCase } from "@application/use-cases/move-piece-use-case";
import { CapturePieceUseCase } from "@application/use-cases/capture-piece-use-case";
import { ResignGameUseCase } from "@application/use-cases/resign-game-use-case";
import { OfferDrawUseCase } from "@application/use-cases/offer-draw-use-case";
import { AcceptDrawUseCase } from "@application/use-cases/accept-draw-use-case";
import { DeclineDrawUseCase } from "@application/use-cases/decline-draw-use-case";
import { ListGamesUseCase } from "@application/use-cases/list-games-use-case";
import { FindPlayersByGameRoomIdUseCase } from "@application/use-cases/find-players-by-game-room-id-use-case";
import { CreateUserUseCase } from "@application/use-cases/create-user-use-case";
import { LoginUseCase } from "@application/use-cases/login-use-case";
import { LogoutUseCase } from "@application/use-cases/logout-use-case";
import { AuthenticateUseCase } from "@application/use-cases/authenticate-use-case";

import { GameRoomRepository } from "@modules/game-room/repositories/game-room-repository";
import { GameRepository } from "@modules/game/repositories/game-repository";
import { PlayerRepository } from "@modules/player/repositories/player-repository";
import { CreateGameRoomService } from "@modules/game-room/services/create-game-room-service";
import { CreateGameService } from "@modules/game/services/create-game-service";
import { FindGameRoomService } from "@modules/game-room/services/find-game-room-service";
import { ListGameRoomsService } from "@modules/game-room/services/list-game-rooms-service";
import { UpdateGameRoomService } from "@modules/game-room/services/update-game-room-service";
import { CreatePlayerService } from "@modules/player/services/create-player-service";
import { FindGameService } from "@modules/game/services/find-game-service";
import { DeletePlayerService } from "@modules/player/services/delete-player-service";
import { FindPlayerService } from "@modules/player/services/find-player-service";
import { UpdateGameService } from "@modules/game/services/update-game-service";
import { UserRepository } from "@modules/auth/repositories/user-repository";
import { CreateUserService } from "@modules/auth/services/create-user-service";
import { LoginService } from "@modules/auth/services/login-service";
import { FindUserService } from "@modules/auth/services/find-user-service";
import { TokenService } from "@modules/auth/services/token-service";
import { SessionRepository } from "@modules/auth/repositories/session-repository";
import { CreateSessionService } from "@modules/auth/services/create-session-service";
import { ValidateSessionService } from "@modules/auth/services/validate-session-service";
import { DeleteSessionService } from "@modules/auth/services/delete-session-service";

import { SessionCookie } from "@transport/http/cookies/session-cookie";

export const sessionCookie = new SessionCookie(env.NODE_ENV === "production");

export const gameRoomRepository = new GameRoomRepository(prisma);
export const gameRepository = new GameRepository(prisma);
export const playerRepository = new PlayerRepository(prisma);
export const userRepository = new UserRepository(prisma);
export const sessionRepository = new SessionRepository(prisma);

export const createGameRoomService = new CreateGameRoomService(
  gameRoomRepository,
);
export const createGameService = new CreateGameService(gameRepository);
export const findGameRoomService = new FindGameRoomService(gameRoomRepository);
export const listGameRoomsService = new ListGameRoomsService(
  gameRoomRepository,
);
export const updateGameRoomService = new UpdateGameRoomService(
  gameRoomRepository,
);
export const createPlayerService = new CreatePlayerService(playerRepository);
export const deletePlayerService = new DeletePlayerService(playerRepository);
export const findPlayerService = new FindPlayerService(playerRepository);
export const findGameService = new FindGameService(gameRepository);
export const updateGameService = new UpdateGameService(gameRepository);
export const createUserService = new CreateUserService(userRepository);
export const loginService = new LoginService(userRepository);
export const findUserService = new FindUserService(userRepository);
export const tokenService = new TokenService(env.JWT_SECRET);
export const createSessionService = new CreateSessionService(sessionRepository);
export const validateSessionService = new ValidateSessionService(
  sessionRepository,
);
export const deleteSessionService = new DeleteSessionService(sessionRepository);

export const createGameUseCase = new CreateGameUseCase(
  createGameRoomService,
  createGameService,
);

export const joinGameUseCase = new JoinGameUseCase(
  findGameRoomService,
  updateGameRoomService,
  createPlayerService,
);

export const leaveGameUseCase = new LeaveGameUseCase(
  findGameRoomService,
  updateGameRoomService,
  deletePlayerService,
  findGameService,
  updateGameService,
);

export const startGameUseCase = new StartGameUseCase(
  findGameRoomService,
  updateGameRoomService,
  findGameService,
  updateGameService,
);

export const listGamesUseCase = new ListGamesUseCase(listGameRoomsService);

export const findGameUseCase = new FindGameUseCase(findGameRoomService);

export const joinSocketRoomUseCase = new JoinSocketRoomUseCase(
  findGameRoomService,
  findGameService,
);

export const gameActionUseCase = new GameActionUseCase(
  findGameRoomService,
  updateGameRoomService,
  findGameService,
  updateGameService,
);

export const movePieceUseCase = new MovePieceUseCase(gameActionUseCase);

export const capturePieceUseCase = new CapturePieceUseCase(gameActionUseCase);

export const resignGameUseCase = new ResignGameUseCase(gameActionUseCase);

export const offerDrawUseCase = new OfferDrawUseCase(gameActionUseCase);

export const acceptDrawUseCase = new AcceptDrawUseCase(gameActionUseCase);

export const declineDrawUseCase = new DeclineDrawUseCase(gameActionUseCase);

export const findPlayersByGameRoomIdUseCase =
  new FindPlayersByGameRoomIdUseCase(findGameRoomService);

export const createUserUseCase = new CreateUserUseCase(createUserService);

export const loginUseCase = new LoginUseCase(
  loginService,
  createSessionService,
  tokenService,
);

export const logoutUseCase = new LogoutUseCase(
  tokenService,
  deleteSessionService,
);

export const authenticateUseCase = new AuthenticateUseCase(
  tokenService,
  validateSessionService,
  findUserService,
);
