import { HandshakeIcon } from "@phosphor-icons/react";

import { Button } from "@components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@components/ui/dialog";

interface DrawOfferDialogProps {
  open: boolean;
  onAccept: VoidFunction;
  onDecline: VoidFunction;
}

function DrawOfferDialog({ open, onAccept, onDecline }: DrawOfferDialogProps) {
  return (
    <Dialog open={open}>
      <DialogContent
        className="items-center gap-4 px-6 py-8 text-center sm:max-w-md"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <HandshakeIcon weight="fill" className="size-14 text-sky-500" />
        <DialogTitle className="text-3xl font-extrabold uppercase">
          Draw offer
        </DialogTitle>
        <DialogDescription className="text-sm">
          Your opponent offered a draw
        </DialogDescription>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="lg" onClick={onAccept}>
            Accept
          </Button>
          <Button size="lg" variant="outline" onClick={onDecline}>
            Decline
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default DrawOfferDialog;
