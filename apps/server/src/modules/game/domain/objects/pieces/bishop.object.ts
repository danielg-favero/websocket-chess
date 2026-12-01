import { calculateDistance } from "@modules/game/domain/helpers/calculate-distance";

import { Piece } from "../piece.object";
import { Position } from "../position.object";
import { Color } from "../color.object";
import { Board } from "../board.object";

export class Bishop extends Piece {
  constructor(color: Color) {
    super(color, "BISHOP");
  }

  public canMove(from: Position, to: Position, board: Board): boolean {
    const { dx, dy } = calculateDistance(from, to);

    const isValidShape = dx === dy && dx >= 1;

    return isValidShape && this.validateBaseMovement(from, to, board);
  }
}
