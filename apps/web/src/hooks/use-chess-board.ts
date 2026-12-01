import { useCallback, useState } from "react";

import type { Board } from "@domain/models/game-model";
import type { PromotionType } from "@domain/models/promotion.model";

import { isPromotion } from "@helpers/is-promotion";

import type { Coordinates, TColorValue } from "@websocket-chess/shared";

type PlayHandler = (
  from: Coordinates,
  to: Coordinates,
  promotion: PromotionType | null,
) => void;

interface PendingPromotion {
  from: Coordinates;
  to: Coordinates;
}

interface UseChessBoardOptions {
  onMove: PlayHandler;
  onCapture: PlayHandler;
}

export const useChessBoard = (
  board: Board,
  playerColor: TColorValue,
  { onMove, onCapture }: UseChessBoardOptions,
) => {
  const [selectedCell, setSelectedCell] = useState<Coordinates | null>(null);
  const [pendingPromotion, setPendingPromotion] =
    useState<PendingPromotion | null>(null);

  const onCellClick = (coordinates: Coordinates) => {
    if (cellIsSelected(coordinates)) {
      setSelectedCell(null);
      return;
    }

    if (cellHasOwnPiece(coordinates)) {
      setSelectedCell(coordinates);
      return;
    }

    if (selectedCell) {
      handlePlay(selectedCell, coordinates);
    }
  };

  const handlePlay = (from: Coordinates, to: Coordinates) => {
    setSelectedCell(null);

    if (isPromotion(board, from, to)) {
      setPendingPromotion({ from, to });
      return;
    }

    play(from, to, null);
  };

  const play: PlayHandler = (from, to, promotion) => {
    if (cellHasPiece(to)) {
      onCapture(from, to, promotion);
    } else {
      onMove(from, to, promotion);
    }
  };

  const confirmPromotion = (promotion: PromotionType) => {
    if (!pendingPromotion) return;

    play(pendingPromotion.from, pendingPromotion.to, promotion);
    setPendingPromotion(null);
  };

  const cancelPromotion = () => setPendingPromotion(null);

  const cellHasPiece = useCallback(
    (coordinates: Coordinates) => {
      return board.grid[coordinates.y][coordinates.x] !== null;
    },
    [board],
  );

  const cellHasOwnPiece = (coordinates: Coordinates) => {
    const piece = board.grid[coordinates.y][coordinates.x];

    return piece?.color.value === playerColor;
  };

  const cellIsSelected = useCallback(
    (coordinates: Coordinates) => {
      if (!selectedCell) return false;

      return (
        selectedCell.x === coordinates.x && selectedCell.y === coordinates.y
      );
    },
    [selectedCell],
  );

  return {
    onCellClick,
    cellIsSelected,
    isPromoting: pendingPromotion !== null,
    confirmPromotion,
    cancelPromotion,
  };
};
