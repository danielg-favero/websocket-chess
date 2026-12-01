import { SignOutIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import Board from "@components/app/board";
import { Button } from "@components/ui/button";

import type { IUseGamePageModel } from "./game-page.model";
import DrawOfferDialog from "./components/draw-offer-dialog";
import GameActions from "./components/game-actions";
import GameResultDialog from "./components/game-result-dialog";
import GameRoomStatusBlockScreen from "./components/game-room-status-block-screen";

export default function GamePageView({
  game,
  gameRoom,
  player,
  isPlaying,
  isFinished,
  hasOfferedDraw,
  hasReceivedDrawOffer,
  startGame,
  capturePiece,
  movePiece,
  resignGame,
  offerDraw,
  acceptDraw,
  declineDraw,
  leaveGame,
  isLoadingPlayers,
  joinedPlayers,
}: IUseGamePageModel) {
  if (!game) return null;
  if (!gameRoom) return null;
  if (!player) return null;

  const canStartGame = !!gameRoom.whitePlayerId && !!gameRoom.blackPlayerId;

  return (
    <>
      <div className="flex flex-col gap-4 w-full flex-1 items-center justify-center p-4">
        <GameRoomStatusBlockScreen status={gameRoom.status} />
        <DrawOfferDialog
          open={isPlaying && hasReceivedDrawOffer}
          onAccept={acceptDraw}
          onDecline={declineDraw}
        />
        {isFinished && <GameResultDialog game={game} player={player} />}
        {!isPlaying && !isFinished && (
          <div className="fixed z-40 bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
            {gameRoom.status === "WAITING_GAME_START" && (
              <Button
                size="lg"
                onClick={() => startGame()}
                disabled={!canStartGame}
                className="shadow-lg"
              >
                Start Game
              </Button>
            )}
            <Button
              size="lg"
              variant="outline"
              onClick={leaveGame}
              className="shadow-lg"
            >
              <SignOutIcon />
              Leave
            </Button>
          </div>
        )}
        <div className="flex flex-col gap-4 items-center justify-center">
          {!isLoadingPlayers && joinedPlayers && (
            <p className="text-sm font-bold">
              Black Pieces:{" "}
              {joinedPlayers.BLACK ? joinedPlayers.BLACK.nickname : "-"}
            </p>
          )}
          <Board
            board={game.board}
            game={game}
            player={player}
            isPlaying={isPlaying}
            onMove={movePiece}
            onCapture={capturePiece}
          />
          {!isLoadingPlayers && joinedPlayers && (
            <p className="text-sm font-bold">
              White Pieces:{" "}
              {joinedPlayers.WHITE ? joinedPlayers.WHITE.nickname : "-"}
            </p>
          )}
          {isPlaying && (
            <GameActions
              hasOfferedDraw={hasOfferedDraw}
              resignGame={resignGame}
              offerDraw={offerDraw}
              leaveGame={leaveGame}
            />
          )}
          {isFinished && (
            <Button variant="outline" asChild>
              <Link to="/">Back to lobby</Link>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
