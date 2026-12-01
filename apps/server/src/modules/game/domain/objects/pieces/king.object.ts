import { calculateDistance } from "@modules/game/domain/helpers/calculate-distance";
import {
  CASTLING_ROOK_COLUMNS,
  CASTLING_ROWS,
  KING_COLUMN,
  TCastlingSide,
} from "@modules/game/value-objects/castling";
import { Direction } from "@modules/game/value-objects/direction";

import { Piece } from "../piece.object";
import { Position } from "../position.object";
import { Color } from "../color.object";
import { Board } from "../board.object";
import { CastlingRights } from "../castling-rights.object";

export class King extends Piece {
  constructor(color: Color) {
    super(color, "KING");
  }

  public canMove(from: Position, to: Position, board: Board): boolean {
    const { dx, dy } = calculateDistance(from, to);

    const isValidShape = Math.max(dx, dy) === 1;

    return isValidShape && this.validateBaseMovement(from, to, board);
  }

  public canCastle(
    from: Position,
    to: Position,
    board: Board,
    castlingRights: CastlingRights,
  ): boolean {
    const { dx, dy } = calculateDistance(from, to);

    if (dx !== 2 || dy !== 0) return false;

    const row = CASTLING_ROWS[this.color.value];

    if (!from.equals(new Position(KING_COLUMN, row))) return false;

    const side = this.getCastlingSide(from, to);

    if (!castlingRights.allows(this.color, side)) return false;

    const rookPosition = new Position(CASTLING_ROOK_COLUMNS[side].from, row);
    const rook = board.getPieceAt(rookPosition);

    if (rook?.type !== "ROOK" || this.isEnemy(rook)) return false;
    if (!this.validateBaseMovement(from, rookPosition, board)) return false;

    const crossed = new Position(CASTLING_ROOK_COLUMNS[side].to, row);

    return [from, crossed, to].every(
      (position) => !board.isSquareAttacked(position, this.color.opposite()),
    );
  }

  public getCastlingSide(from: Position, to: Position): TCastlingSide {
    const direction = this.getMovementDirection(from, to);

    return direction.x === Direction.x.right ? "kingSide" : "queenSide";
  }
}
