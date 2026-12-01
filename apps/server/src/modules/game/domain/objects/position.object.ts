import { BOARD_SIZE } from "@websocket-chess/shared";

export class Position {
  x: number;
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  equals(other: Position): boolean {
    return this.x === other.x && this.y === other.y;
  }

  isLightSquare(): boolean {
    return (this.x + this.y) % 2 === 0;
  }

  isInsideBoard() {
    return (
      this.x >= 0 && this.x < BOARD_SIZE && this.y >= 0 && this.y < BOARD_SIZE
    );
  }

  toJSON() {
    return { x: this.x, y: this.y };
  }
}
