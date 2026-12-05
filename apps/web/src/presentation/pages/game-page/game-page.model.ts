import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  SERVER_EVENTS,
  type Coordinates,
  type GenericEventTransaction,
  type TServerEvents,
} from "@websocket-chess/shared";
import { toast } from "@lib/toast";

import { useGameSounds } from "@hooks/use-game-sounds";

import type { IJoinGameRoomService } from "@data/services/join-game-room-service.types";
import type { IStartGameService } from "@data/services/start-game-service.types";
import type { IMovePieceService } from "@data/services/move-piece-service.types";
import type { ICapturePieceService } from "@data/services/capture-piece-service.types";
import type { IResignGameService } from "@data/services/resign-game-service.types";
import type { IOfferDrawService } from "@data/services/offer-draw-service.types";
import type { IAcceptDrawService } from "@data/services/accept-draw-service.types";
import type { IDeclineDrawService } from "@data/services/decline-draw-service.types";
import type { ILeaveGameService } from "@data/services/leave-game-service.types";
import type {
  GetPlayersResponse,
  IGetPlayersService,
} from "@data/services/get-players-service.types";

import { ErrorCodes } from "@domain/errors/codes";
import type { PromotionType } from "@domain/models/promotion.model";

import type { ISocketClient } from "@infra/socket/types";

import type { ISoundPlayer } from "@lib/sound-player";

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
  soundPlayer: ISoundPlayer;
  joinGameRoomService: IJoinGameRoomService;
  startGameService: IStartGameService;
  movePieceService: IMovePieceService;
  capturePieceService: ICapturePieceService;
  resignGameService: IResignGameService;
  offerDrawService: IOfferDrawService;
  acceptDrawService: IAcceptDrawService;
  declineDrawService: IDeclineDrawService;
  leaveGameService: ILeaveGameService;
  getPlayersService: IGetPlayersService;
  gameRoomId: string;
}

export const useGamePageModel = ({
  gameStore,
  gameRoomStore,
  currentPlayerStore,
  clearSession,
  socketClient,
  soundPlayer,
  gameRoomId,
  joinGameRoomService,
  startGameService,
  capturePieceService,
  getPlayersService,
  movePieceService,
  resignGameService,
  offerDrawService,
  acceptDrawService,
  declineDrawService,
  leaveGameService,
}: IUseGamePageModelParams) => {
  const navigate = useNavigate();

  const { game } = gameStore;
  const { gameRoom } = gameRoomStore;
  const { player } = currentPlayerStore;

  useGameSounds(game, soundPlayer);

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
      queryKey: [
        ...GAME_PAGE_KEYS.GET_PLAYERS,
        gameRoomId,
        gameRoom?.whitePlayerId,
        gameRoom?.blackPlayerId,
      ],
      queryFn: () => getPlayersService.execute({ gameRoomId }),
      enabled: !!gameRoom,
      placeholderData: keepPreviousData,
    });

  const handleMovePiece = (
    from: Coordinates,
    to: Coordinates,
    promotion: PromotionType | null,
  ) => {
    movePieceService.execute({
      gameRoomId,
      from,
      to,
      promotion,
    });
  };

  const handleCapturePiece = (
    from: Coordinates,
    to: Coordinates,
    promotion: PromotionType | null,
  ) => {
    capturePieceService.execute({
      gameRoomId,
      from,
      to,
      promotion,
    });
  };

  useEffect(() => {
    joinGameRoomService.execute({
      gameRoomId,
    });
  }, []);

  const hasLeft =
    !!gameRoom &&
    !!player &&
    gameRoom.whitePlayerId !== player.id &&
    gameRoom.blackPlayerId !== player.id;

  useEffect(() => {
    if (hasLeft) {
      navigate("/", { replace: true });
    }
  }, [hasLeft, navigate]);

  const isPlaying = game?.status === "PLAYING" && gameRoom?.status === "STARTED";
  const isFinished =
    gameRoom?.status === "FINISHED" ||
    (!!game && game.status !== "NOT_STARTED" && game.status !== "PLAYING");

  const drawOfferedBy = game?.drawOfferedBy?.value ?? null;
  const hasOfferedDraw =
    drawOfferedBy !== null && drawOfferedBy === player?.color.value;
  const hasReceivedDrawOffer = drawOfferedBy !== null && !hasOfferedDraw;

  return {
    game,
    gameRoom,
    player,
    isPlaying,
    isFinished,
    hasOfferedDraw,
    hasReceivedDrawOffer,
    startGame: () => startGameService.execute({ gameRoomId }),
    movePiece: handleMovePiece,
    capturePiece: handleCapturePiece,
    resignGame: () => resignGameService.execute({ gameRoomId }),
    offerDraw: () => offerDrawService.execute({ gameRoomId }),
    acceptDraw: () => acceptDrawService.execute({ gameRoomId }),
    declineDraw: () => declineDrawService.execute({ gameRoomId }),
    leaveGame: () => leaveGameService.execute({ gameRoomId }),
    joinedPlayers,
    isLoadingPlayers,
  };
};

export type IUseGamePageModel = ReturnType<typeof useGamePageModel>;
