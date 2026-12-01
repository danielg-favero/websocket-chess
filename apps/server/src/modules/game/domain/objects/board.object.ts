import { BOARD_SIZE } from "@websocket-chess/shared";

import { Color } from "./color.object";
import { Piece } from "./piece.object";
import { Position } from "./position.object";

export class Board {
  grid: Array<Array<Piece | null>>;

  constructor() {
    this.grid = Array.from({ length: BOARD_SIZE }, () =>
      Array(BOARD_SIZE).fill(null),
    );
  }

  placePieceAt(piece: Piece, position: Position): void {
    this.grid[position.y][position.x] = piece;
  }

  getPieceAt(position: Position): Piece | null {
    return this.grid[position.y][position.x];
  }

  movePieceTo(from: Position, to: Position): void {
    const piece = this.getPieceAt(from);
    this.grid[to.y][to.x] = piece;
    this.grid[from.y][from.x] = null;
  }

  removePieceAt(position: Position): void {
    this.grid[position.y][position.x] = null;
  }

  clone(): Board {
    const board = new Board();
    board.grid = this.grid.map((row) => [...row]);

    return board;
  }

  getPositions(): Position[] {
    return this.grid.flatMap((row, y) => row.map((_, x) => new Position(x, y)));
  }

  findKing(color: Color): Position | null {
    const king = this.getPositions().find((position) => {
      const piece = this.getPieceAt(position);

      return piece?.type === "KING" && piece.color.equals(color);
    });

    return king ?? null;
  }

  isSquareAttacked(target: Position, attacker: Color): boolean {
    return this.getPositions().some((from) => {
      const piece = this.getPieceAt(from);

      if (!piece || !piece.color.equals(attacker)) return false;

      return piece.canAttack(from, target, this);
    });
  }

  isInCheck(color: Color): boolean {
    const king = this.findKing(color);

    if (!king) return false;

    return this.isSquareAttacked(king, color.opposite());
  }

  public toJSON() {
    return {
      grid: this.grid.map((row) => row.map((piece) => piece?.toJSON() || null)),
    };
  }
}
