import { BOARD_POSITIONS } from "@tests/fixtures/create-empty-board";

import { Board } from "../board.object";
import { Color } from "../color.object";
import { Position } from "../position.object";
import { Rook } from "./rook.object";

describe("Rook", () => {
  it("Should only move in straight lines", () => {
    const rook = new Rook(new Color("WHITE"));
    const from = new Position(3, 4);
    const board = new Board();
    board.placePieceAt(rook, from);

    const reachable = BOARD_POSITIONS.filter((to) =>
      rook.canMove(from, to, board),
    ).map(({ x, y }) => `${x},${y}`);

    expect(reachable).toEqual([
      "3,0", "3,1", "3,2", "3,3", "0,4", "1,4", "2,4", "4,4",
      "5,4", "6,4", "7,4", "3,5", "3,6", "3,7",
    ]);
  });
});
