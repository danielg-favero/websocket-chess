import type { TColorValue } from "@websocket-chess/shared";

import { Button } from "@components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@components/ui/dialog";

import {
  PROMOTION_TYPES,
  type PromotionType,
} from "@domain/models/promotion.model";

import Piece from "./piece";

interface PromotionDialogProps {
  open: boolean;
  color: TColorValue;
  onSelect: (promotion: PromotionType) => void;
  onCancel: VoidFunction;
}

const PROMOTION_LABELS: Record<PromotionType, string> = {
  QUEEN: "Queen",
  ROOK: "Rook",
  BISHOP: "Bishop",
  KNIGHT: "Knight",
};

function PromotionDialog({
  open,
  color,
  onSelect,
  onCancel,
}: PromotionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Promote pawn</DialogTitle>
          <DialogDescription>Choose the new piece</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-4 gap-2">
          {PROMOTION_TYPES.map((type) => (
            <Button
              key={type}
              variant="outline"
              className="h-auto flex-col py-2"
              onClick={() => onSelect(type)}
            >
              <Piece color={color} type={type} className="text-3xl" />
              {PROMOTION_LABELS[type]}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default PromotionDialog;
