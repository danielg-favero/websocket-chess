import { FlagIcon, HandshakeIcon, SignOutIcon } from "@phosphor-icons/react";

import { Button } from "@components/ui/button";

import type { IUseGamePageModel } from "../game-page.model";

import ConfirmDialog from "./confirm-dialog";

type GameActionsProps = Pick<
  IUseGamePageModel,
  | "hasOfferedDraw"
  | "resignGame"
  | "offerDraw"
  | "leaveGame"
>;

function GameActions({
  hasOfferedDraw,
  resignGame,
  offerDraw,
  leaveGame,
}: GameActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button variant="outline" disabled={hasOfferedDraw} onClick={offerDraw}>
        <HandshakeIcon />
        {hasOfferedDraw ? "Draw offered" : "Offer draw"}
      </Button>
      <ConfirmDialog
        trigger={
          <Button variant="destructive">
            <FlagIcon />
            Resign
          </Button>
        }
        title="Resign the game?"
        description="Your opponent will win the game"
        confirmLabel="Resign"
        onConfirm={resignGame}
      />
      <ConfirmDialog
        trigger={
          <Button variant="outline">
            <SignOutIcon />
            Leave
          </Button>
        }
        title="Leave the game?"
        description="You will resign and your opponent will win the game"
        confirmLabel="Leave"
        onConfirm={leaveGame}
      />
    </div>
  );
}

export default GameActions;
