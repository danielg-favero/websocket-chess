import type { TColorValue } from "@websocket-chess/shared";

import { Button } from "@components/ui/button";
import { Spinner } from "@components/ui/spinner";

import type { GameSummary } from "@domain/models/game-summary.model";

import { cn } from "@lib/utils";

import GameStatus from "./game-status";

interface GameListItemProps {
  game: GameSummary;
  isPlayer: boolean;
  isJoining: boolean;
  disabled: boolean;
  onEnter: VoidFunction;
}

const PLAYER_COLORS: Array<{
  color: TColorValue;
  label: string;
  className: string;
}> = [
  { color: "WHITE", label: "White pieces", className: "bg-white" },
  { color: "BLACK", label: "Black pieces", className: "bg-black" },
];

function GameListItem({
  game,
  isPlayer,
  isJoining,
  disabled,
  onEnter,
}: GameListItemProps) {
  return (
    <li className="flex items-center justify-between gap-3 border p-2">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {PLAYER_COLORS.map(({ color, label, className }) => {
          const player = game.players[color];

          return (
            <div key={color} className="flex min-w-0 items-center gap-2">
              <span
                role="img"
                aria-label={label}
                title={label}
                className={cn(
                  "size-3 shrink-0 border border-foreground/40",
                  className,
                )}
              />
              <span
                className={cn(
                  "truncate",
                  player ? "font-medium" : "text-muted-foreground",
                )}
              >
                {player ? player.nickname : "-"}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <GameStatus status={game.status} />
        <Button
          size="sm"
          className="w-16"
          disabled={disabled}
          onClick={onEnter}
        >
          {isJoining && <Spinner />}
          {isPlayer ? "Return" : "Join"}
        </Button>
      </div>
    </li>
  );
}

export default GameListItem;
