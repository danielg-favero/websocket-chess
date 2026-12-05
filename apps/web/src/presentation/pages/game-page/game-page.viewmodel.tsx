import { useParams } from "react-router-dom";

import { JoinGameRoomService } from "@data/services/join-game-room-service";
import { StartGameService } from "@data/services/start-game-service";
import { MovePieceService } from "@data/services/move-piece-service";
import { CapturePieceService } from "@data/services/capture-piece-service";
import { ResignGameService } from "@data/services/resign-game-service";
import { OfferDrawService } from "@data/services/offer-draw-service";
import { AcceptDrawService } from "@data/services/accept-draw-service";
import { DeclineDrawService } from "@data/services/decline-draw-service";
import { LeaveGameService } from "@data/services/leave-game-service";
import { GetPlayersService } from "@data/services/get-players-service";

import { socketClient } from "@infra/socket/instance";
import { HTTPClient } from "@infra/http/client";

import { SoundPlayer } from "@lib/sound-player";

import { useGame } from "@presentation/stores/game-store";
import { useGameRoom } from "@presentation/stores/game-room-store";
import { useCurrentPlayer } from "@presentation/stores/current-player.store";
import { clearSession } from "@presentation/stores/clear-session";

import { useGamePageModel } from "./game-page.model";
import GamePageView from "./game-page.view";

const httpClient = new HTTPClient();
const soundPlayer = new SoundPlayer();

const joinGameRoomService = new JoinGameRoomService(socketClient);
const startGameService = new StartGameService(socketClient);
const movePieceService = new MovePieceService(socketClient);
const capturePieceService = new CapturePieceService(socketClient);
const resignGameService = new ResignGameService(socketClient);
const offerDrawService = new OfferDrawService(socketClient);
const acceptDrawService = new AcceptDrawService(socketClient);
const declineDrawService = new DeclineDrawService(socketClient);
const leaveGameService = new LeaveGameService(socketClient);
const getPlayersService = new GetPlayersService(httpClient);

export default function GamePageViewModel() {
  const { gameRoomId } = useParams();

  const gameStore = useGame();
  const gameRoomStore = useGameRoom();
  const currentPlayerStore = useCurrentPlayer();

  const methods = useGamePageModel({
    gameRoomId: gameRoomId!,
    gameStore,
    gameRoomStore,
    currentPlayerStore,
    clearSession,
    socketClient,
    soundPlayer,
    joinGameRoomService,
    startGameService,
    movePieceService,
    capturePieceService,
    resignGameService,
    offerDrawService,
    acceptDrawService,
    declineDrawService,
    leaveGameService,
    getPlayersService,
  });

  return <GamePageView {...methods} />;
}
