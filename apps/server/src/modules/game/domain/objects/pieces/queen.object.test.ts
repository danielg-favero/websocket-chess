import { BOARD_POSITIONS } from "@tests/fixtures/create-empty-board";

import { Board } from "../board.object";
import { Color } from "../color.object";
import { Position } from "../position.object";
import { Queen } from "./queen.object";

describe("Queen", () => {
  it("Should only move in straight lines and diagonally", () => {
    const queen = new Queen(new Color("WHITE"));
    const from = new Position(3, 4);
    const board = new Board();
    board.placePieceAt(queen, from);

    const reachable = BOARD_POSITIONS.filter((to) =>
      queen.canMove(from, to, board),
    ).map(({ x, y }) => `${x},${y}`);

    expect(reachable).toEqual([
      "3,0", "7,0", "0,1", "3,1", "6,1", "1,2", "3,2", "5,2",
      "2,3", "3,3", "4,3", "0,4", "1,4", "2,4", "4,4", "5,4",
      "6,4", "7,4", "2,5", "3,5", "4,5", "1,6", "3,6", "5,6",
      "0,7", "3,7", "6,7",
    ]);
  });
});
