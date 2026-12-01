import { TColorValue } from "@websocket-chess/shared";

import { BOARD_POSITIONS } from "@tests/fixtures/create-empty-board";

import { Board } from "../board.object";
import { Color } from "../color.object";
import { Position } from "../position.object";
import { Pawn } from "./pawn.object";
import { Rook } from "./rook.object";

function setup(color: TColorValue, from: Position) {
  const pawn = new Pawn(new Color(color));
  const board = new Board();
  board.placePieceAt(pawn, from);

  return { pawn, board };
}

describe("Pawn", () => {
  describe("canMove", () => {
    it.each<[TColorValue, number, string[]]>([
      ["WHITE", 6, ["4,4", "4,5"]],
      ["BLACK", 1, ["4,2", "4,3"]],
    ])(
      "Should move a %s pawn one or two squares forward from the initial row",
      (color, row, expected) => {
        const from = new Position(4, row);
        const { pawn, board } = setup(color, from);

        const reachable = BOARD_POSITIONS.filter((to) =>
          pawn.canMove(from, to, board),
        ).map(({ x, y }) => `${x},${y}`);

        expect(reachable).toEqual(expected);
      },
    );

    it.each<[TColorValue, string[]]>([
      ["WHITE", ["4,3"]],
      ["BLACK", ["4,5"]],
    ])(
      "Should move a %s pawn only one square forward after the initial row",
      (color, expected) => {
        const from = new Position(4, 4);
        const { pawn, board } = setup(color, from);

        const reachable = BOARD_POSITIONS.filter((to) =>
          pawn.canMove(from, to, board),
        ).map(({ x, y }) => `${x},${y}`);

        expect(reachable).toEqual(expected);
      },
    );

    it.each([5, 4])("Should not move to an occupied square on row %i", (row) => {
      const from = new Position(4, 6);
      const to = new Position(4, row);
      const { pawn, board } = setup("WHITE", from);
      board.placePieceAt(new Rook(new Color("BLACK")), to);

      expect(pawn.canMove(from, to, board)).toBe(false);
    });
  });

  describe("canAttack", () => {
    it.each<[TColorValue, string[]]>([
      ["WHITE", ["2,3", "4,3"]],
      ["BLACK", ["2,5", "4,5"]],
    ])(
      "Should attack the diagonals in front of a %s pawn even if they are empty",
      (color, expected) => {
        const from = new Position(3, 4);
        const { pawn } = setup(color, from);

        const attacked = BOARD_POSITIONS.filter((to) =>
          pawn.canAttack(from, to),
        ).map(({ x, y }) => `${x},${y}`);

        expect(attacked).toEqual(expected);
      },
    );
  });

  describe("canCapture", () => {
    it.each<[TColorValue, TColorValue, string[]]>([
      ["WHITE", "BLACK", ["2,3", "4,3"]],
      ["BLACK", "WHITE", ["2,5", "4,5"]],
    ])(
      "Should capture with a %s pawn only one square diagonally forward",
      (color, enemyColor, expected) => {
        const from = new Position(3, 4);

        const capturable = BOARD_POSITIONS.filter((to) => {
          const { pawn, board } = setup(color, from);

          if (!board.getPieceAt(to)) {
            board.placePieceAt(new Rook(new Color(enemyColor)), to);
          }

          return pawn.canCapture(from, to, board);
        }).map(({ x, y }) => `${x},${y}`);

        expect(capturable).toEqual(expected);
      },
    );
  });

  describe("canCaptureEnPassant", () => {
    const from = new Position(4, 3);
    const target = new Position(3, 2);

    it("Should capture on the en passant target", () => {
      const { pawn } = setup("WHITE", from);

      expect(pawn.canCaptureEnPassant(from, target, target)).toBe(true);
    });

    it("Should not capture without an en passant target", () => {
      const { pawn } = setup("WHITE", from);

      expect(pawn.canCaptureEnPassant(from, target, null)).toBe(false);
    });

    it("Should not capture on another square", () => {
      const { pawn } = setup("WHITE", from);
      const to = new Position(5, 2);

      expect(pawn.canCaptureEnPassant(from, to, target)).toBe(false);
    });

    it("Should not capture a target that it does not attack", () => {
      const { pawn } = setup("WHITE", from);
      const far = new Position(1, 2);

      expect(pawn.canCaptureEnPassant(from, far, far)).toBe(false);
    });
  });

  describe("getEnPassantTarget", () => {
    it.each<[TColorValue, number, number, number]>([
      ["WHITE", 6, 4, 5],
      ["BLACK", 1, 3, 2],
    ])(
      "Should return the square behind a %s pawn that moved two squares",
      (color, fromRow, toRow, targetRow) => {
        const from = new Position(4, fromRow);
        const { pawn } = setup(color, from);

        expect(pawn.getEnPassantTarget(from, new Position(4, toRow))).toEqual(
          new Position(4, targetRow),
        );
      },
    );

    it("Should return null if the pawn moved one square", () => {
      const from = new Position(4, 6);
      const { pawn } = setup("WHITE", from);

      expect(pawn.getEnPassantTarget(from, new Position(4, 5))).toBeNull();
    });
  });

  describe("canPromote", () => {
    it.each<[TColorValue, number, boolean]>([
      ["WHITE", 0, true],
      ["WHITE", 7, false],
      ["BLACK", 7, true],
      ["BLACK", 0, false],
    ])("Should check a %s pawn on row %i as %s", (color, row, expected) => {
      const pawn = new Pawn(new Color(color));

      expect(pawn.canPromote(new Position(4, row))).toBe(expected);
    });
  });
});
