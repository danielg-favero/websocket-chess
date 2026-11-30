import { CreateGameRoomService } from "@data/services/create-game-service";
import { JoinGameService } from "@data/services/join-game-service";
import { ListGamesService } from "@data/services/list-games-service";

import { HTTPClient } from "@infra/http/client";

import { useCurrentUser } from "@presentation/stores/current-user.store";
import { useSocketConnectionStore } from "@presentation/stores/socket-connection.store";

import { useLobbyPageModel } from "./lobby-page.model";
import LobbyPageView from "./lobby-page.view";

const httpClient = new HTTPClient();
const createGameService = new CreateGameRoomService(httpClient);
const joinGameService = new JoinGameService(httpClient);
const listGamesService = new ListGamesService(httpClient);

export default function LobbyPageViewModel() {
  const currentUserStore = useCurrentUser();
  const socketConnectionStore = useSocketConnectionStore();

  const methods = useLobbyPageModel({
    createGameService,
    joinGameService,
    listGamesService,
    currentUserStore,
    socketConnectionStore,
  });

  return <LobbyPageView {...methods} />;
}
