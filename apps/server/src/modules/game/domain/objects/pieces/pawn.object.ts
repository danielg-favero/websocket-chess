import { calculateDistance } from "@modules/game/domain/helpers/calculate-distance";
import { Direction } from "@modules/game/value-objects/direction";

import { Piece } from "../piece.object";
import { Position } from "../position.object";
import { Color } from "../color.object";
import { Board } from "../board.object";

const WHITE_INITIAL_ROW = 6;
const BLACK_INITIAL_ROW = 1;
const WHITE_PROMOTION_ROW = 0;
const BLACK_PROMOTION_ROW = 7;

export class Pawn extends Piece {
  constructor(color: Color) {
    super(color, "PAWN");
  }

  public override canAttack(from: Position, to: Position): boolean {
    if (!to.isInsideBoard()) return false;

    const { dx, dy } = calculateDistance(from, to);

    if (dx !== 1 || dy !== 1) return false;

    const direction = this.getMovementDirection(from, to);

    if (this.color.isWhite() && direction.y !== Direction.y.up) return false;
    if (this.color.isBlack() && direction.y !== Direction.y.down) return false;

    return true;
  }

  public canMove(from: Position, to: Position, board: Board): boolean {
    const direction = this.getMovementDirection(from, to);

    if (direction.x !== Direction.x.idle) return false;

    if (!this.validateBaseMovement(from, to, board)) return false;
    if (board.getPieceAt(to)) return false;

    if (this.color.isWhite() && direction.y !== Direction.y.up) return false;
    if (this.color.isBlack() && direction.y !== Direction.y.down) return false;

    if (from.y === to.y - direction.y) {
      return true;
    }

    return this.isFirstMove(from) && from.y === to.y - direction.y * 2;
  }

  public canCaptureEnPassant(
    from: Position,
    to: Position,
    enPassantTarget: Position | null,
  ): boolean {
    if (!enPassantTarget) return false;

    return to.equals(enPassantTarget) && this.canAttack(from, to);
  }

  public getEnPassantTarget(from: Position, to: Position): Position | null {
    const { dy } = calculateDistance(from, to);

    if (dy !== 2) return null;

    return new Position(from.x, (from.y + to.y) / 2);
  }

  public canPromote(to: Position): boolean {
    const promotionRow = this.color.isWhite()
      ? WHITE_PROMOTION_ROW
      : BLACK_PROMOTION_ROW;

    return to.y === promotionRow;
  }

  private isFirstMove(from: Position): boolean {
    const initialRow = this.color.isWhite()
      ? WHITE_INITIAL_ROW
      : BLACK_INITIAL_ROW;

    return from.y === initialRow;
  }
}
