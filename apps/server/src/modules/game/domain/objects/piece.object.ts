import { Coordinates, TPieceStatus, TPieceType } from "@websocket-chess/shared";

import { Direction } from "@modules/game/value-objects/direction";
import { PIECE_SYMBOLS } from "@modules/game/value-objects/piece-symbols";

import { Color } from "./color.object";
import { Position } from "./position.object";
import { Board } from "./board.object";

export abstract class Piece {
  color: Color;
  type: TPieceType;
  status: TPieceStatus;

  constructor(color: Color, type: TPieceType, status?: TPieceStatus) {
    this.color = color;
    this.type = type;
    this.status = status || "ACTIVE";
  }

  public setStatus(status: TPieceStatus): void {
    this.status = status;
  }

  public abstract canMove(from: Position, to: Position, board: Board): boolean;

  public canCapture(from: Position, to: Position, board: Board): boolean {
    return (
      this.canAttack(from, to, board) && this.isEnemy(board.getPieceAt(to))
    );
  }

  public canAttack(from: Position, to: Position, board: Board): boolean {
    return this.canMove(from, to, board);
  }

  public validateBaseMovement(
    from: Position,
    to: Position,
    board: Board,
  ): boolean {
    return to.isInsideBoard() && this.isPathClear(from, to, board);
  }

  public isEnemy(other: Piece | null): boolean {
    if (!other) return false;
    return !this.color.equals(other.color);
  }

  public getMovementDirection(from: Position, to: Position): Coordinates {
    const dx = from.x - to.x;
    const dy = from.y - to.y;

    const { left, right, idle: idleX } = Direction.x;
    const { up, down, idle: idleY } = Direction.y;

    return {
      x: dx === 0 ? idleX : dx > 0 ? left : right,
      y: dy === 0 ? idleY : dy > 0 ? up : down,
    };
  }

  private isPathClear(from: Position, to: Position, board: Board): boolean {
    const direction = this.getMovementDirection(from, to);

    if (
      direction.x === Direction.x.idle &&
      direction.y === Direction.y.idle
    ) {
      return false;
    }

    let current = new Position(from.x + direction.x, from.y + direction.y);

    while (current.isInsideBoard()) {
      if (current.x === to.x && current.y === to.y) {
        return true;
      }

      if (board.getPieceAt(current)) {
        return false;
      }

      current = new Position(current.x + direction.x, current.y + direction.y);
    }

    return false;
  }

  public getSymbol(): string {
    const symbol = PIECE_SYMBOLS[this.type];

    return this.color.isWhite() ? symbol : symbol.toLowerCase();
  }

  public toJSON() {
    return {
      color: this.color.toJSON(),
      type: this.type,
      status: this.status,
    };
  }
}
