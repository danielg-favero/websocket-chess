import type { TGameRoomStatus } from "@websocket-chess/shared";

import { cn } from "@lib/utils";

const GAME_STATUS: Record<
  TGameRoomStatus,
  { label: string; className: string }
> = {
  CREATED: { label: "Open", className: "bg-sky-500" },
  WAITING_OPPONENT: { label: "Waiting opponent", className: "bg-green-500" },
  WAITING_GAME_START: { label: "Waiting start", className: "bg-amber-500" },
  STARTED: { label: "Playing", className: "bg-violet-500" },
  FINISHED: { label: "Finished", className: "bg-red-500" },
};

function GameStatus({ status }: { status: TGameRoomStatus }) {
  const { label, className } = GAME_STATUS[status];

  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap text-muted-foreground">
      <span className={cn("size-2 shrink-0 rounded-full", className)} />
      {label}
    </span>
  );
}

export default GameStatus;
