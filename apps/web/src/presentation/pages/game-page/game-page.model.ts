import { useQuery } from "@tanstack/react-query";

import { useEffect } from "react";
import {
  SERVER_EVENTS,
  type Coordinates,
  type GenericEventTransaction,
  type TServerEvents,
} from "@websocket-chess/shared";
import { toast } from "@lib/toast";

import type { IJoinGameRoomService } from "@data/services/join-game-room-service.types";
import type { IStartGameService } from "@data/services/start-game-service.types";
import type { IMovePieceService } from "@data/services/move-piece-service.types";
import type { ICapturePieceService } from "@data/services/capture-piece-service.types";
import type {
  GetPlayersResponse,
  IGetPlayersService,
} from "@data/services/get-players-service.types";

import { ErrorCodes } from "@domain/errors/codes";

import type { ISocketClient } from "@infra/socket/types";

import type { ICurrentPlayerStore } from "@presentation/stores/current-player.store";
import type { IGameRoomStore } from "@presentation/stores/game-room-store";
import type { IGameStore } from "@presentation/stores/game-store";
import { GAME_PAGE_KEYS } from "./lobby-page.keys";

interface IUseGamePageModelParams {
  gameStore: IGameStore;
  gameRoomStore: IGameRoomStore;
  currentPlayerStore: ICurrentPlayerStore;
  clearSession: VoidFunction;
  socketClient: ISocketClient;
  joinGameRoomService: IJoinGameRoomService;
  startGameService: IStartGameService;
  movePieceService: IMovePieceService;
  capturePieceService: ICapturePieceService;
  getPlayersService: IGetPlayersService;
  gameRoomId: string;
}

export const useGamePageModel = ({
  gameStore,
  gameRoomStore,
  currentPlayerStore,
  clearSession,
  socketClient,
  gameRoomId,
  joinGameRoomService,
  startGameService,
  capturePieceService,
  getPlayersService,
  movePieceService,
}: IUseGamePageModelParams) => {
  useEffect(() => {
    const handleMessage = (
      message: GenericEventTransaction<TServerEvents>,
    ) => {
      console.log(message);
      if (message.type === SERVER_EVENTS.GAME_ROOM_STATE) {
        gameRoomStore.setGameRoom(message.payload);
      }

      if (message.type === SERVER_EVENTS.GAME_STATE) {
        gameStore.setGame(message.payload);
      }

      if (message.type === SERVER_EVENTS.PLAYER_STATE) {
        currentPlayerStore.setPlayer(message.payload);
      }

      if (message.type === SERVER_EVENTS.ERROR) {
        toast.error(message.payload.message);

        if (message.payload.code === ErrorCodes.UNAUTHORIZED) {
          clearSession();
        }
      }
    };

    socketClient.on("message", handleMessage);

    return () => {
      socketClient.off("message", handleMessage);

      gameStore.clearGame();
      gameRoomStore.clearGameRoom();
      currentPlayerStore.setPlayer(null);
    };
  }, []);

  const { data: joinedPlayers, isLoading: isLoadingPlayers } =
    useQuery<GetPlayersResponse>({
      queryKey: [...GAME_PAGE_KEYS.GET_PLAYERS, gameRoomId],
      queryFn: () => getPlayersService.execute({ gameRoomId }),
    });

  const handleMovePiece = (from: Coordinates, to: Coordinates) => {
    movePieceService.execute({
      gameRoomId,
      from,
      to,
    });
  };

  const handleCapturePiece = (from: Coordinates, to: Coordinates) => {
    capturePieceService.execute({
      gameRoomId,
      from,
      to,
    });
  };

  useEffect(() => {
    joinGameRoomService.execute({
      gameRoomId,
    });
  }, []);

  return {
    game: gameStore.game,
    gameRoom: gameRoomStore.gameRoom,
    player: currentPlayerStore.player,
    startGame: () => startGameService.execute({ gameRoomId }),
    movePiece: handleMovePiece,
    capturePiece: handleCapturePiece,
    joinedPlayers,
    isLoadingPlayers,
  };
};

export type IUseGamePageModel = ReturnType<typeof useGamePageModel>;
