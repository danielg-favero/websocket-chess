import { BOARD_POSITIONS } from "@tests/fixtures/create-empty-board";

import { Board } from "../board.object";
import { Color } from "../color.object";
import { Position } from "../position.object";
import { King } from "./king.object";

describe("King", () => {
  it("Should only move one square in any direction", () => {
    const king = new King(new Color("WHITE"));
    const from = new Position(3, 4);
    const board = new Board();
    board.placePieceAt(king, from);

    const reachable = BOARD_POSITIONS.filter((to) =>
      king.canMove(from, to, board),
    ).map(({ x, y }) => `${x},${y}`);

    expect(reachable).toEqual([
      "2,3", "3,3", "4,3", "2,4", "4,4", "2,5", "3,5", "4,5",
    ]);
  });
});
