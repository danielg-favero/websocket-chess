import { BOARD_POSITIONS } from "@tests/fixtures/create-empty-board";

import { Board } from "../board.object";
import { Color } from "../color.object";
import { Position } from "../position.object";
import { Knight } from "./knight.object";
import { Pawn } from "./pawn.object";

describe("Knight", () => {
  it("Should only move in an L shape", () => {
    const knight = new Knight(new Color("WHITE"));
    const from = new Position(3, 4);

    const reachable = BOARD_POSITIONS.filter((to) =>
      knight.canMove(from, to),
    ).map(({ x, y }) => `${x},${y}`);

    expect(reachable).toEqual([
      "2,2", "4,2", "1,3", "5,3", "1,5", "5,5", "2,6", "4,6",
    ]);
  });

  it("Should jump over other pieces", () => {
    const knight = new Knight(new Color("WHITE"));
    const from = new Position(1, 7);
    const to = new Position(2, 5);
    const board = new Board();
    board.placePieceAt(knight, from);
    board.placePieceAt(new Pawn(new Color("WHITE")), new Position(1, 6));
    board.placePieceAt(new Pawn(new Color("WHITE")), new Position(2, 6));
    board.placePieceAt(new Pawn(new Color("BLACK")), to);

    expect(knight.canMove(from, to)).toBe(true);
    expect(knight.canCapture(from, to, board)).toBe(true);
  });
});
