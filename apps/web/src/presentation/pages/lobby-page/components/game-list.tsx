import { Spinner } from "@components/ui/spinner";

import type { IUseLobbyPageModel } from "../lobby-page.model";

import GameListEmpty from "./game-list-empty";
import GameListItem from "./game-list-item";

type GameListProps = Pick<
  IUseLobbyPageModel,
  | "games"
  | "isLoadingGames"
  | "isListGamesError"
  | "isPlayerOf"
  | "canEnterGame"
  | "enterGame"
  | "joiningGameRoomId"
  | "isJoiningGame"
  | "isConnected"
>;

function GameList({
  games,
  isLoadingGames,
  isListGamesError,
  isPlayerOf,
  canEnterGame,
  enterGame,
  joiningGameRoomId,
  isJoiningGame,
  isConnected,
}: GameListProps) {
  if (isLoadingGames) {
    return (
      <div className="flex justify-center py-6">
        <Spinner />
      </div>
    );
  }

  if (isListGamesError && !games.length) {
    return (
      <p className="py-6 text-center text-destructive">
        Could not load the games
      </p>
    );
  }

  if (!games.length) {
    return <GameListEmpty />;
  }

  return (
    <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
      {games.map((game) => (
        <GameListItem
          key={game.id}
          game={game}
          isPlayer={isPlayerOf(game)}
          isJoining={joiningGameRoomId === game.id}
          disabled={!canEnterGame(game) || isJoiningGame || !isConnected}
          onEnter={() => enterGame(game)}
        />
      ))}
    </ul>
  );
}

export default GameList;
