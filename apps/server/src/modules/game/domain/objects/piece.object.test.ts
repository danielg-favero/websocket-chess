import { TPieceType } from "@websocket-chess/shared";

import { Direction } from "@modules/game/value-objects/direction";

import { createPiece } from "../helpers/create-piece";
import { Board } from "./board.object";
import { Color } from "./color.object";
import { Queen } from "./pieces/queen.object";
import { Position } from "./position.object";

const PIECE_TYPES: TPieceType[] = [
  "KING",
  "QUEEN",
  "ROOK",
  "BISHOP",
  "KNIGHT",
  "PAWN",
];

const OUT_OF_BOARD: Array<[string, Position, Position]> = [
  ["left", new Position(0, 4), new Position(-1, 4)],
  ["right", new Position(7, 4), new Position(8, 4)],
  ["top", new Position(4, 0), new Position(4, -1)],
  ["bottom", new Position(4, 7), new Position(4, 8)],
];

const { left, right, idle: idleX } = Direction.x;
const { up, down, idle: idleY } = Direction.y;

const DIRECTIONS: Array<[string, number, number]> = [
  ["left", left, idleY],
  ["right", right, idleY],
  ["up", idleX, up],
  ["down", idleX, down],
  ["up left", left, up],
  ["up right", right, up],
  ["down left", left, down],
  ["down right", right, down],
];

const FROM = new Position(3, 3);

function setup() {
  const piece = new Queen(new Color("WHITE"));
  const ally = new Queen(new Color("WHITE"));
  const enemy = new Queen(new Color("BLACK"));
  const board = new Board();
  board.placePieceAt(piece, FROM);

  return { piece, ally, enemy, board };
}

describe("Piece", () => {
  describe("setStatus", () => {
    it("Should start as active", () => {
      expect(setup().piece.status).toBe("ACTIVE");
    });

    it("Should change the status", () => {
      const { piece } = setup();

      piece.setStatus("CAPTURED");

      expect(piece.status).toBe("CAPTURED");
    });
  });

  describe("canMove", () => {
    it.each(PIECE_TYPES)("Should not move a %s to its own square", (type) => {
      const piece = createPiece(type, new Color("WHITE"));
      const board = new Board();
      board.placePieceAt(piece, FROM);

      expect(piece.canMove(FROM, FROM, board)).toBe(false);
    });

    it.each<[TPieceType, Position, Position]>([
      ["KING", new Position(4, 0), new Position(4, -1)],
      ["QUEEN", new Position(4, 0), new Position(4, -1)],
      ["ROOK", new Position(4, 0), new Position(4, -1)],
      ["BISHOP", new Position(4, 0), new Position(5, -1)],
      ["KNIGHT", new Position(4, 0), new Position(5, -2)],
      ["PAWN", new Position(4, 0), new Position(4, -1)],
    ])("Should not move a %s out of the board", (type, from, to) => {
      const piece = createPiece(type, new Color("WHITE"));
      const board = new Board();
      board.placePieceAt(piece, from);

      expect(piece.canMove(from, to, board)).toBe(false);
    });

    it.each<[TPieceType, Position, Position, Position]>([
      ["QUEEN", new Position(3, 7), new Position(3, 5), new Position(3, 3)],
      ["ROOK", new Position(0, 7), new Position(0, 5), new Position(0, 3)],
      ["BISHOP", new Position(2, 7), new Position(4, 5), new Position(6, 3)],
      ["PAWN", new Position(4, 6), new Position(4, 5), new Position(4, 4)],
    ])("Should not move a %s through a piece", (type, from, blocker, to) => {
      const piece = createPiece(type, new Color("WHITE"));
      const board = new Board();
      board.placePieceAt(piece, from);

      expect(piece.canMove(from, to, board)).toBe(true);

      board.placePieceAt(new Queen(new Color("BLACK")), blocker);

      expect(piece.canMove(from, to, board)).toBe(false);
    });
  });

  describe("canCapture", () => {
    const to = new Position(3, 0);

    it("Should capture an enemy when it can move to the square", () => {
      const { piece, enemy, board } = setup();
      board.placePieceAt(enemy, to);

      expect(piece.canCapture(FROM, to, board)).toBe(true);
    });

    it("Should not capture an enemy when it cannot move to the square", () => {
      const { piece, enemy, board } = setup();
      board.placePieceAt(enemy, to);
      jest.spyOn(piece, "canMove").mockReturnValue(false);

      expect(piece.canCapture(FROM, to, board)).toBe(false);
    });

    it("Should not capture an ally", () => {
      const { piece, ally, board } = setup();
      board.placePieceAt(ally, to);

      expect(piece.canCapture(FROM, to, board)).toBe(false);
    });

    it("Should not capture an empty square", () => {
      const { piece, board } = setup();

      expect(piece.canCapture(FROM, to, board)).toBe(false);
    });

    it.each<[TPieceType, Position, Position]>([
      ["KING", new Position(4, 0), new Position(4, -1)],
      ["QUEEN", new Position(4, 0), new Position(4, -1)],
      ["ROOK", new Position(4, 0), new Position(4, -1)],
      ["BISHOP", new Position(4, 0), new Position(5, -1)],
      ["KNIGHT", new Position(4, 0), new Position(5, -2)],
      ["PAWN", new Position(4, 0), new Position(5, -1)],
    ])("Should not capture with a %s out of the board", (type, from, target) => {
      const piece = createPiece(type, new Color("WHITE"));
      const board = new Board();
      board.placePieceAt(piece, from);

      expect(piece.canCapture(from, target, board)).toBe(false);
    });
  });

  describe("canAttack", () => {
    it.each([true, false])("Should match canMove when it is %s", (canMove) => {
      const { piece, board } = setup();
      jest.spyOn(piece, "canMove").mockReturnValue(canMove);

      expect(piece.canAttack(FROM, new Position(3, 0), board)).toBe(canMove);
    });
  });

  describe("validateBaseMovement", () => {
    it("Should accept a square inside the board with a clear path", () => {
      const { piece, board } = setup();

      expect(piece.validateBaseMovement(FROM, new Position(3, 0), board)).toBe(
        true,
      );
    });

    it("Should reject a blocked path", () => {
      const { piece, enemy, board } = setup();
      board.placePieceAt(enemy, new Position(3, 1));

      expect(piece.validateBaseMovement(FROM, new Position(3, 0), board)).toBe(
        false,
      );
    });

    it.each(OUT_OF_BOARD)(
      "Should reject a square out of the board on the %s",
      (_, from, to) => {
        const { piece, board } = setup();

        expect(piece.validateBaseMovement(from, to, board)).toBe(false);
      },
    );
  });

  describe("isEnemy", () => {
    it("Should return true for a piece of another color", () => {
      const { piece, enemy } = setup();

      expect(piece.isEnemy(enemy)).toBe(true);
    });

    it("Should return false for a piece of the same color", () => {
      const { piece, ally } = setup();

      expect(piece.isEnemy(ally)).toBe(false);
    });

    it("Should return false when there is no piece", () => {
      expect(setup().piece.isEnemy(null)).toBe(false);
    });
  });

  describe("getMovementDirection", () => {
    it.each(DIRECTIONS)("Should return the direction to the %s", (_, x, y) => {
      const to = new Position(FROM.x + x * 3, FROM.y + y * 3);

      expect(setup().piece.getMovementDirection(FROM, to)).toEqual({ x, y });
    });

    it("Should return no direction for the same square", () => {
      expect(setup().piece.getMovementDirection(FROM, FROM)).toEqual({
        x: idleX,
        y: idleY,
      });
    });
  });

  describe("isPathClear", () => {
    it.each(DIRECTIONS)("Should accept a clear path to the %s", (_, x, y) => {
      const { piece, board } = setup();
      const to = new Position(FROM.x + x * 3, FROM.y + y * 3);

      expect(piece["isPathClear"](FROM, to, board)).toBe(true);
    });

    it.each(DIRECTIONS)("Should reject a blocked path to the %s", (_, x, y) => {
      const { piece, ally, board } = setup();
      const to = new Position(FROM.x + x * 3, FROM.y + y * 3);
      board.placePieceAt(ally, new Position(FROM.x + x * 2, FROM.y + y * 2));

      expect(piece["isPathClear"](FROM, to, board)).toBe(false);
    });

    it("Should ignore a piece on the target square", () => {
      const { piece, enemy, board } = setup();
      const to = new Position(3, 0);
      board.placePieceAt(enemy, to);

      expect(piece["isPathClear"](FROM, to, board)).toBe(true);
    });

    it("Should reject the same square", () => {
      const { piece, board } = setup();

      expect(piece["isPathClear"](FROM, FROM, board)).toBe(false);
    });

    it("Should reject a square that is not aligned", () => {
      const { piece, board } = setup();

      expect(piece["isPathClear"](FROM, new Position(4, 5), board)).toBe(false);
    });

    it.each(OUT_OF_BOARD)(
      "Should reject a path that leaves the board on the %s",
      (_, from, to) => {
        const { piece, board } = setup();

        expect(piece["isPathClear"](from, to, board)).toBe(false);
      },
    );
  });

  describe("getSymbol", () => {
    it.each<[TPieceType, string]>([
      ["KING", "K"],
      ["QUEEN", "Q"],
      ["ROOK", "R"],
      ["BISHOP", "B"],
      ["KNIGHT", "N"],
      ["PAWN", "P"],
    ])("Should return the symbol of a %s", (type, symbol) => {
      expect(createPiece(type, new Color("WHITE")).getSymbol()).toBe(symbol);
      expect(createPiece(type, new Color("BLACK")).getSymbol()).toBe(
        symbol.toLowerCase(),
      );
    });
  });

  describe("toJSON", () => {
    it("Should return the color, type and status", () => {
      const { piece } = setup();

      expect(piece.toJSON()).toEqual({
        color: { value: "WHITE" },
        type: "QUEEN",
        status: "ACTIVE",
      });
    });
  });
});
