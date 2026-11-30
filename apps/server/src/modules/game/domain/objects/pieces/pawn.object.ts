import { Piece } from "../piece.object";
import { Position } from "../position.object";
import { Color } from "../color.object";
import { Board } from "../board.object";

const WHITE_INITIAL_ROW = 6;
const BLACK_INITIAL_ROW = 1;

export class Pawn extends Piece {
  constructor(color: Color) {
    super(color, "PAWN");
  }

  public override canCapture(
    from: Position,
    to: Position,
    board: Board,
  ): boolean {
    const direction = this.getMovementDirection(from, to);

    if (direction.x !== 1 && direction.x !== -1) return false;
    if (this.color.isWhite() && direction.y !== -1) return false;
    if (this.color.isBlack() && direction.y !== 1) return false;

    if (!this.isEnemy(board.getPieceAt(to))) return false;

    return true;
  }

  public canMove(from: Position, to: Position, board: Board): boolean {
    if (!this.validateBaseMovement(from, to, board)) return false;

    const direction = this.getMovementDirection(from, to);

    if (direction.x !== 0) return false;

    if (this.color.isWhite() && direction.y !== -1) return false;
    if (this.color.isBlack() && direction.y !== 1) return false;

    if (from.y === to.y - direction.y) {
      return true;
    }

    return this.isFirstMove(from) && from.y === to.y - direction.y * 2;
  }

  private isFirstMove(from: Position): boolean {
    const initialRow = this.color.isWhite()
      ? WHITE_INITIAL_ROW
      : BLACK_INITIAL_ROW;

    return from.y === initialRow;
  }
}
