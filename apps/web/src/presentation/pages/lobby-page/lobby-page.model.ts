import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import type { ICreateGameRoomService } from "@data/services/create-game-service.types";
import type {
  IJoinGameService,
  JoinGamePayload,
} from "@data/services/join-game-service.types";

import { useAppForm } from "@hooks/use-field-context";

import type { ISocketConnectionStore } from "@presentation/stores/socket-connection.store";

import { LOBBY_PAGE_KEYS } from "./lobby-page.keys";
import { joinGameSchema } from "./lobby-page.schemas";

interface IUseLobbyPageModelParams {
  createGameService: ICreateGameRoomService;
  joinGameService: IJoinGameService;
  socketConnectionStore: ISocketConnectionStore;
}

export const useLobbyPageModel = ({
  createGameService,
  joinGameService,
  socketConnectionStore,
}: IUseLobbyPageModelParams) => {
  const navigate = useNavigate();

  const { mutate: joinGame, isPending: isJoiningGame } = useMutation({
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

  return {
    isConnected: socketConnectionStore.isConnected,
    isCreatingGame,
    isJoiningGame,
    createGame: () => createGame(),
    joinGameForm,
  };
};

export type IUseLobbyPageModel = ReturnType<typeof useLobbyPageModel>;
