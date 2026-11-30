import { GameControllerIcon } from "@phosphor-icons/react";

function GameListEmpty() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-dashed px-4 py-8 text-center">
      <div className="flex size-10 items-center justify-center bg-muted text-muted-foreground">
        <GameControllerIcon className="size-5" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">No games available</p>
        <p className="text-balance text-muted-foreground">
          Create a new game or type a game code to play with your friends
        </p>
      </div>
    </div>
  );
}

export default GameListEmpty;
