import { TPieceType } from "@websocket-chess/shared";

import { Color } from "../objects/color.object";
import { Piece } from "../objects/piece.object";
import { Bishop } from "../objects/pieces/bishop.object";
import { King } from "../objects/pieces/king.object";
import { Knight } from "../objects/pieces/knight.object";
import { Pawn } from "../objects/pieces/pawn.object";
import { Queen } from "../objects/pieces/queen.object";
import { Rook } from "../objects/pieces/rook.object";

const PIECES: Record<TPieceType, new (color: Color) => Piece> = {
  KING: King,
  QUEEN: Queen,
  ROOK: Rook,
  BISHOP: Bishop,
  KNIGHT: Knight,
  PAWN: Pawn,
};

export function createPiece(type: TPieceType, color: Color): Piece {
  return new PIECES[type](color);
}
