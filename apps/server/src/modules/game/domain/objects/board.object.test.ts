import { TPieceType } from "@websocket-chess/shared";

import { BOARD_POSITIONS } from "@tests/fixtures/create-empty-board";

import { createPiece } from "../helpers/create-piece";
import { Board } from "./board.object";
import { Color } from "./color.object";
import { King } from "./pieces/king.object";
import { Pawn } from "./pieces/pawn.object";
import { Rook } from "./pieces/rook.object";
import { Position } from "./position.object";

const WHITE = new Color("WHITE");
const BLACK = new Color("BLACK");

type PiecePlacement = [TPieceType, Color, number, number];

describe("Board", () => {
  describe("removePieceAt", () => {
    it("Should leave the square empty", () => {
      const position = new Position(0, 7);
      const board = new Board();
      board.placePieceAt(new Rook(WHITE), position);

      board.removePieceAt(position);

      expect(board.getPieceAt(position)).toBeNull();
    });
  });

  describe("clone", () => {
    it("Should not change the original board", () => {
      const from = new Position(0, 7);
      const to = new Position(0, 0);
      const rook = new Rook(WHITE);
      const board = new Board();
      board.placePieceAt(rook, from);

      const clone = board.clone();
      clone.movePieceTo(from, to);

      expect(clone.getPieceAt(to)).toBe(rook);
      expect(board.getPieceAt(from)).toBe(rook);
      expect(board.getPieceAt(to)).toBeNull();
    });
  });

  describe("getPositions", () => {
    it("Should return every position of the board", () => {
      expect(new Board().getPositions()).toEqual(BOARD_POSITIONS);
    });
  });

  describe("findKing", () => {
    it("Should find the king of the given color", () => {
      const board = new Board();
      board.placePieceAt(new King(BLACK), new Position(4, 0));
      board.placePieceAt(new King(WHITE), new Position(4, 7));

      expect(board.findKing(WHITE)).toEqual(new Position(4, 7));
      expect(board.findKing(BLACK)).toEqual(new Position(4, 0));
    });

    it("Should return null if there is no king of the given color", () => {
      const board = new Board();
      board.placePieceAt(new King(BLACK), new Position(4, 0));

      expect(board.findKing(WHITE)).toBeNull();
    });
  });

  describe("isSquareAttacked", () => {
    it("Should return true if a piece attacks the square", () => {
      const board = new Board();
      board.placePieceAt(new Rook(WHITE), new Position(0, 7));

      expect(board.isSquareAttacked(new Position(0, 0), WHITE)).toBe(true);
    });

    it("Should return false if no piece attacks the square", () => {
      const board = new Board();
      board.placePieceAt(new Rook(WHITE), new Position(0, 7));

      expect(board.isSquareAttacked(new Position(1, 0), WHITE)).toBe(false);
    });

    it("Should return false if the attack is blocked", () => {
      const board = new Board();
      board.placePieceAt(new Rook(WHITE), new Position(0, 7));
      board.placePieceAt(new Pawn(BLACK), new Position(0, 3));

      expect(board.isSquareAttacked(new Position(0, 0), WHITE)).toBe(false);
    });

    it("Should ignore pieces of the other color", () => {
      const board = new Board();
      board.placePieceAt(new Rook(WHITE), new Position(0, 7));

      expect(board.isSquareAttacked(new Position(0, 0), BLACK)).toBe(false);
    });

    it("Should not consider the forward move of a pawn as an attack", () => {
      const board = new Board();
      board.placePieceAt(new Pawn(WHITE), new Position(4, 4));

      expect(board.isSquareAttacked(new Position(4, 3), WHITE)).toBe(false);
      expect(board.isSquareAttacked(new Position(3, 3), WHITE)).toBe(true);
    });
  });

  describe("isInCheck", () => {
    it("Should return true if the king is attacked", () => {
      const board = new Board();
      board.placePieceAt(new King(WHITE), new Position(4, 7));
      board.placePieceAt(new Rook(BLACK), new Position(4, 0));

      expect(board.isInCheck(WHITE)).toBe(true);
    });

    it("Should return false if the king is not attacked", () => {
      const board = new Board();
      board.placePieceAt(new King(WHITE), new Position(4, 7));
      board.placePieceAt(new Rook(BLACK), new Position(3, 0));

      expect(board.isInCheck(WHITE)).toBe(false);
    });

    it("Should return false if there is no king", () => {
      const board = new Board();
      board.placePieceAt(new Rook(BLACK), new Position(4, 0));

      expect(board.isInCheck(WHITE)).toBe(false);
    });
  });

  describe("hasInsufficientMaterial", () => {
    const createBoard = (pieces: PiecePlacement[]) => {
      const board = new Board();

      const allPieces: PiecePlacement[] = [
        ["KING", WHITE, 4, 7],
        ["KING", BLACK, 4, 0],
        ...pieces,
      ];

      allPieces.forEach(([type, color, x, y]) =>
        board.placePieceAt(createPiece(type, color), new Position(x, y)),
      );

      return board;
    };

    it.each<[string, PiecePlacement[]]>([
      ["only kings", []],
      ["a bishop", [["BISHOP", WHITE, 0, 0]]],
      ["a knight", [["KNIGHT", BLACK, 0, 0]]],
      [
        "bishops on squares of the same color",
        [
          ["BISHOP", WHITE, 0, 0],
          ["BISHOP", BLACK, 2, 0],
        ],
      ],
    ])("Should return true for %s", (_, pieces) => {
      expect(createBoard(pieces).hasInsufficientMaterial()).toBe(true);
    });

    it.each<[string, PiecePlacement[]]>([
      ["a pawn", [["PAWN", WHITE, 0, 1]]],
      ["a rook", [["ROOK", WHITE, 0, 0]]],
      ["a queen", [["QUEEN", WHITE, 0, 0]]],
      [
        "bishops on squares of different colors",
        [
          ["BISHOP", WHITE, 0, 0],
          ["BISHOP", BLACK, 1, 0],
        ],
      ],
      [
        "two knights",
        [
          ["KNIGHT", WHITE, 0, 0],
          ["KNIGHT", WHITE, 2, 0],
        ],
      ],
      [
        "a bishop and a knight",
        [
          ["BISHOP", WHITE, 0, 0],
          ["KNIGHT", BLACK, 2, 0],
        ],
      ],
    ])("Should return false for %s", (_, pieces) => {
      expect(createBoard(pieces).hasInsufficientMaterial()).toBe(false);
    });
  });

  describe("getKey", () => {
    it("Should represent the pieces and empty squares", () => {
      const board = new Board();
      board.placePieceAt(new King(BLACK), new Position(4, 0));
      board.placePieceAt(new Rook(WHITE), new Position(0, 7));

      expect(board.getKey()).toBe(
        "----k---/--------/--------/--------/--------/--------/--------/R-------",
      );
    });
  });
});
