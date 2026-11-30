import { useState } from "react";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import type { ICreateGameRoomService } from "@data/services/create-game-service.types";
import type {
  IJoinGameService,
  JoinGamePayload,
} from "@data/services/join-game-service.types";
import type { IListGamesService } from "@data/services/list-games-service.types";

import type { GameSummary } from "@domain/models/game-summary.model";

import { useAppForm } from "@hooks/use-field-context";

import type { ICurrentUserStore } from "@presentation/stores/current-user.store";
import type { ISocketConnectionStore } from "@presentation/stores/socket-connection.store";

import { LOBBY_PAGE_KEYS } from "./lobby-page.keys";
import { joinGameSchema } from "./lobby-page.schemas";

const LIST_GAMES_POLLING_INTERVAL_IN_MS = 5000;

type LobbyTab = "create-game" | "join-game";

interface IUseLobbyPageModelParams {
  createGameService: ICreateGameRoomService;
  joinGameService: IJoinGameService;
  listGamesService: IListGamesService;
  currentUserStore: ICurrentUserStore;
  socketConnectionStore: ISocketConnectionStore;
}

export const useLobbyPageModel = ({
  createGameService,
  joinGameService,
  listGamesService,
  currentUserStore,
  socketConnectionStore,
}: IUseLobbyPageModelParams) => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<LobbyTab>("create-game");

  const {
    data: games,
    isLoading: isLoadingGames,
    isError: isListGamesError,
  } = useQuery({
    queryKey: LOBBY_PAGE_KEYS.LIST_GAMES,
    queryFn: () => listGamesService.execute(),
    enabled: activeTab === "join-game",
    refetchInterval: LIST_GAMES_POLLING_INTERVAL_IN_MS,
    placeholderData: keepPreviousData,
  });

  const {
    mutate: joinGame,
    isPending: isJoiningGame,
    variables: joinGamePayload,
  } = useMutation({
    mutationKey: LOBBY_PAGE_KEYS.JOIN_GAME,
    onSuccess: (response) => {
      navigate(`/game/${response.id}`);
    },
    mutationFn: (payload: JoinGamePayload) => joinGameService.execute(payload),
  });

  const { mutate: createGame, isPending: isCreatingGame } = useMutation({
    mutationKey: LOBBY_PAGE_KEYS.CREATE_GAME,
    onSuccess: ({ id }) => {
      joinGame({ gameRoomId: id });
    },
    mutationFn: () => createGameService.execute(),
  });

  const joinGameForm = useAppForm({
    defaultValues: {
      gameRoomId: "",
    },
    validators: {
      onSubmit: joinGameSchema,
    },
    onSubmit: ({ value }) => {
      joinGame(joinGameSchema.parse(value));
    },
  });

  const isPlayerOf = ({ players }: GameSummary) =>
    [players.WHITE, players.BLACK].some(
      (player) => player?.userId === currentUserStore.user?.id,
    );

  const canEnterGame = (game: GameSummary) =>
    game.status !== "FINISHED" && (isPlayerOf(game) || !game.isFull);

  const enterGame = (game: GameSummary) => {
    if (isPlayerOf(game)) {
      navigate(`/game/${game.id}`);
      return;
    }

    joinGame({ gameRoomId: game.id });
  };

  return {
    activeTab,
    setActiveTab: (tab: string) => setActiveTab(tab as LobbyTab),
    games: games ?? [],
    isLoadingGames,
    isListGamesError,
    isPlayerOf,
    canEnterGame,
    enterGame,
    joiningGameRoomId:
      isJoiningGame && joinGamePayload ? joinGamePayload.gameRoomId : null,
    isConnected: socketConnectionStore.isConnected,
    isCreatingGame,
    isJoiningGame,
    createGame: () => createGame(),
    joinGameForm,
  };
};

export type IUseLobbyPageModel = ReturnType<typeof useLobbyPageModel>;
