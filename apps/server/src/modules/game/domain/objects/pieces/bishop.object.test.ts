import { BOARD_POSITIONS } from "@tests/fixtures/create-empty-board";

import { Board } from "../board.object";
import { Color } from "../color.object";
import { Position } from "../position.object";
import { Bishop } from "./bishop.object";

describe("Bishop", () => {
  it("Should only move diagonally", () => {
    const bishop = new Bishop(new Color("WHITE"));
    const from = new Position(3, 4);
    const board = new Board();
    board.placePieceAt(bishop, from);

    const reachable = BOARD_POSITIONS.filter((to) =>
      bishop.canMove(from, to, board),
    ).map(({ x, y }) => `${x},${y}`);

    expect(reachable).toEqual([
      "7,0", "0,1", "6,1", "1,2", "5,2", "2,3", "4,3", "2,5",
      "4,5", "1,6", "5,6", "0,7", "6,7",
    ]);
  });
});
