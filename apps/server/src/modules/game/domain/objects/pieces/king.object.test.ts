import { TColorValue } from "@websocket-chess/shared";

import { TCastlingSide } from "@modules/game/value-objects/castling";
import { BOARD_POSITIONS } from "@tests/fixtures/create-empty-board";

import { Board } from "../board.object";
import { CastlingRights } from "../castling-rights.object";
import { Color } from "../color.object";
import { Position } from "../position.object";
import { King } from "./king.object";
import { Knight } from "./knight.object";
import { Rook } from "./rook.object";

const CASTLINGS: Array<[TColorValue, TCastlingSide, number, number, number]> = [
  ["WHITE", "kingSide", 7, 6, 7],
  ["WHITE", "queenSide", 7, 2, 0],
  ["BLACK", "kingSide", 0, 6, 7],
  ["BLACK", "queenSide", 0, 2, 0],
];

function setup(color: TColorValue = "WHITE", row = 7, rookColumn = 7) {
  const king = new King(new Color(color));
  const from = new Position(4, row);
  const to = new Position(6, row);
  const board = new Board();
  board.placePieceAt(king, from);
  board.placePieceAt(new Rook(new Color(color)), new Position(rookColumn, row));

  return { king, from, to, board, rights: CastlingRights.createInitial() };
}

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

  describe("canCastle", () => {
    it.each(CASTLINGS)(
      "Should castle the %s king on the %s",
      (color, side, row, toColumn, rookColumn) => {
        const { king, from, board, rights } = setup(color, row, rookColumn);
        const to = new Position(toColumn, row);

        expect(king.canCastle(from, to, board, rights)).toBe(true);
        expect(king.getCastlingSide(from, to)).toBe(side);
      },
    );

    it.each([
      [5, 7],
      [7, 7],
      [6, 6],
      [4, 5],
    ])("Should not castle to %i,%i", (x, y) => {
      const { king, from, board, rights } = setup();

      expect(king.canCastle(from, new Position(x, y), board, rights)).toBe(
        false,
      );
    });

    it("Should not castle out of the initial square", () => {
      const { king, board, rights } = setup();
      const from = new Position(4, 6);
      const to = new Position(6, 6);

      expect(king.canCastle(from, to, board, rights)).toBe(false);
    });

    it("Should not castle without the right", () => {
      const { king, from, to, board, rights } = setup();
      rights.revokeAt(new Position(7, 7));

      expect(king.canCastle(from, to, board, rights)).toBe(false);
    });

    it("Should not castle without a rook", () => {
      const { king, from, to, board, rights } = setup();
      board.removePieceAt(new Position(7, 7));

      expect(king.canCastle(from, to, board, rights)).toBe(false);
    });

    it("Should not castle with another piece", () => {
      const { king, from, to, board, rights } = setup();
      board.placePieceAt(new Knight(new Color("WHITE")), new Position(7, 7));

      expect(king.canCastle(from, to, board, rights)).toBe(false);
    });

    it("Should not castle with an enemy rook", () => {
      const { king, from, to, board, rights } = setup();
      board.placePieceAt(new Rook(new Color("BLACK")), new Position(7, 7));

      expect(king.canCastle(from, to, board, rights)).toBe(false);
    });

    it.each([1, 2, 3])("Should not castle through a piece on column %i", (x) => {
      const { king, from, board, rights } = setup("WHITE", 7, 0);
      board.placePieceAt(new Knight(new Color("WHITE")), new Position(x, 7));

      expect(king.canCastle(from, new Position(2, 7), board, rights)).toBe(
        false,
      );
    });

    it.each([4, 5, 6])("Should not castle if column %i is attacked", (x) => {
      const { king, from, to, board, rights } = setup();
      board.placePieceAt(new Rook(new Color("BLACK")), new Position(x, 0));

      expect(king.canCastle(from, to, board, rights)).toBe(false);
    });

    it("Should castle if only the rook or its path is attacked", () => {
      const { king, from, board, rights } = setup("WHITE", 7, 0);
      board.placePieceAt(new Rook(new Color("BLACK")), new Position(0, 0));
      board.placePieceAt(new Rook(new Color("BLACK")), new Position(1, 0));

      expect(king.canCastle(from, new Position(2, 7), board, rights)).toBe(
        true,
      );
    });
  });
});
