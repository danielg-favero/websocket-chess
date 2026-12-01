import { useState } from "react";
import { Link } from "react-router-dom";

import {
  FlagCheckeredIcon,
  HandshakeIcon,
  SmileySadIcon,
  TrophyIcon,
} from "@phosphor-icons/react";
import type { TDrawReason, TGameStatus } from "@websocket-chess/shared";

import { Button } from "@components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@components/ui/dialog";

import type { Game } from "@domain/models/game-model";
import type { Player } from "@domain/models/player.model";

import { useConfetti } from "@hooks/use-confetti";

import { cn } from "@lib/utils";

interface GameResultDialogProps {
  game: Game;
  player: Player;
}

const GAME_RESULTS = {
  WIN: {
    title: "You won!",
    description: "Victory",
    icon: TrophyIcon,
    iconClassName: "text-amber-500",
  },
  LOSS: {
    title: "You lost",
    description: "Defeat",
    icon: SmileySadIcon,
    iconClassName: "text-destructive",
  },
  DRAW: {
    title: "Draw",
    description: "Draw",
    icon: HandshakeIcon,
    iconClassName: "text-sky-500",
  },
  FINISHED: {
    title: "Game finished",
    description: "The game is over",
    icon: FlagCheckeredIcon,
    iconClassName: "text-muted-foreground",
  },
} as const;

const FINISH_REASONS: Partial<Record<TGameStatus, string>> = {
  CHECKMATE: "by checkmate",
  RESIGNED: "by resignation",
};

const DRAW_REASONS: Record<TDrawReason, string> = {
  AGREEMENT: "by agreement",
  STALEMATE: "by stalemate",
  INSUFFICIENT_MATERIAL: "by insufficient material",
  FIFTY_MOVES: "by the fifty-move rule",
  THREEFOLD_REPETITION: "by threefold repetition",
};

function getResult({ game, player }: GameResultDialogProps) {
  if (game.status === "DRAW") return "DRAW";

  if (!game.winner) return "FINISHED";

  return game.winner.value === player.color.value ? "WIN" : "LOSS";
}

function getReason({ status, drawReason, winner }: Game) {
  if (drawReason) return DRAW_REASONS[drawReason];

  if (!winner) return null;

  return FINISH_REASONS[status] ?? null;
}

function GameResultDialog({ game, player }: GameResultDialogProps) {
  const [isOpen, setIsOpen] = useState(true);

  const result = getResult({ game, player });
  const reason = getReason(game);

  const {
    title,
    description,
    icon: Icon,
    iconClassName,
  } = GAME_RESULTS[result];

  useConfetti(isOpen && result === "WIN");

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="items-center gap-6 px-6 py-10 text-center sm:max-w-2xl">
        <Icon weight="fill" className={cn("size-20", iconClassName)} />
        <DialogTitle className="text-5xl font-extrabold uppercase sm:text-8xl">
          {title}
        </DialogTitle>
        <DialogDescription className="text-lg">
          {reason ? `${description} ${reason}` : description}
        </DialogDescription>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="lg" asChild>
            <Link to="/">Back to lobby</Link>
          </Button>
          <DialogClose asChild>
            <Button size="lg" variant="outline">
              View board
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default GameResultDialog;
