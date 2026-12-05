import { TColorValue, TGameStatus, TPieceType } from "@websocket-chess/shared";

import { PROMOTION_TYPES } from "@modules/game/value-objects/promotion";

import { Game } from "./game.entity";

import { CannotCaptureOwnPieceError } from "../errors/cannot-capture-own-piece";
import { DrawAlreadyOfferedError } from "../errors/draw-already-offered";
import { DrawNotOfferedError } from "../errors/draw-not-offered";
import { GameAlreadyStartedError } from "../errors/game-already-started";
import { GameIsFinishedError } from "../errors/game-is-finished";
import { GameNotStartedError } from "../errors/game-not-started";
import { InvalidCaptureError } from "../errors/invalid-capture";
import { InvalidMoveError } from "../errors/invalid-move";
import { InvalidPositionError } from "../errors/invalid-position";
import { InvalidTurnError } from "../errors/invalid-turn";
import { KingInCheckError } from "../errors/king-in-check";
import { NoPieceFoundError } from "../errors/no-piece-found";
import { OutOfBoundsError } from "../errors/out-of-bounds";
import { createPiece } from "../helpers/create-piece";
import { Board } from "../objects/board.object";
import { Color } from "../objects/color.object";
import { Pawn } from "../objects/pieces/pawn.object";
import { Rook } from "../objects/pieces/rook.object";
import { Position } from "../objects/position.object";

const FROM = new Position(0, 7);
const TO = new Position(0, 0);

const TURNS: Array<[TColorValue, TColorValue]> = [
  ["WHITE", "BLACK"],
  ["BLACK", "WHITE"],
];

const FINISHED_STATUSES: TGameStatus[] = ["CHECKMATE", "RESIGNED", "DRAW"];

type PiecePlacement = [TPieceType, TColorValue, number, number];

const BACK_RANK_MATE: PiecePlacement[] = [
  ["KING", "BLACK", 6, 0],
  ["PAWN", "BLACK", 5, 1],
  ["PAWN", "BLACK", 6, 1],
  ["PAWN", "BLACK", 7, 1],
  ["KING", "WHITE", 6, 7],
  ["ROOK", "WHITE", 0, 0],
];

const STALEMATE: PiecePlacement[] = [
  ["KING", "BLACK", 7, 0],
  ["KING", "WHITE", 6, 2],
  ["QUEEN", "WHITE", 5, 1],
];

function createGame(turn: TColorValue, pieces: PiecePlacement[]): Game {
  const board = new Board();

  pieces.forEach(([type, color, x, y]) =>
    board.placePieceAt(createPiece(type, new Color(color)), new Position(x, y)),
  );

  return new Game("1", {
    ...Game.createInitialState(),
    board,
    turn: new Color(turn),
    status: "PLAYING",
  });
}

function setup(turn: TColorValue = "WHITE") {
  const rook = new Rook(new Color(turn));
  const ally = new Pawn(new Color(turn));
  const enemy = new Pawn(new Color(turn === "WHITE" ? "BLACK" : "WHITE"));
  const board = new Board();
  board.placePieceAt(rook, FROM);

  const game = new Game("1", {
    ...Game.createInitialState(),
    board,
    turn: new Color(turn),
    status: "PLAYING",
  });

  return { game, board, rook, ally, enemy };
}

describe("Game", () => {
  describe("start", () => {
    it("Should start a game that was not started", () => {
      const game = new Game("1", Game.createInitialState());

      game.start();

      expect(game.status).toBe("PLAYING");
    });

    it.each<TGameStatus>(["PLAYING", ...FINISHED_STATUSES])(
      "Should throw an error if the status is %s",
      (status) => {
        const { game } = setup();
        game.status = status;

        expect(() => game.start()).toThrow(GameAlreadyStartedError);
        expect(game.status).toBe(status);
      },
    );
  });

  describe("validateStatus", () => {
    it("Should accept a game that is being played", () => {
      const { game } = setup();

      expect(() => game.validateStatus()).not.toThrow();
    });

    it("Should throw an error if the game was not started", () => {
      const { game } = setup();
      game.status = "NOT_STARTED";

      expect(() => game.validateStatus()).toThrow(GameNotStartedError);
    });

    it.each(FINISHED_STATUSES)(
      "Should throw an error if the status is %s",
      (status) => {
        const { game } = setup();
        game.status = status;

        expect(() => game.validateStatus()).toThrow(GameIsFinishedError);
      },
    );
  });

  describe("validateTurn", () => {
    it.each(TURNS)("Should accept %s on its own turn", (turn) => {
      const { game } = setup(turn);

      expect(() => game.validateTurn(new Color(turn))).not.toThrow();
    });

    it.each(TURNS)("Should throw an error on the turn of %s", (turn, other) => {
      const { game } = setup(turn);

      expect(() => game.validateTurn(new Color(other))).toThrow(
        InvalidTurnError,
      );
    });
  });

  describe("validateMovement", () => {
    it("Should throw an error if the game is not being played", () => {
      const { game } = setup();
      game.status = "NOT_STARTED";

      expect(() => game.validateMovement(FROM, TO)).toThrow(
        GameNotStartedError,
      );
    });

    it("Should throw an error if from is not a position", () => {
      const { game } = setup();
      const from = { x: 0, y: 7 } as Position;

      expect(() => game.validateMovement(from, TO)).toThrow(
        InvalidPositionError,
      );
    });

    it("Should throw an error if to is not a position", () => {
      const { game } = setup();
      const to = { x: 0, y: 0 } as Position;

      expect(() => game.validateMovement(FROM, to)).toThrow(
        InvalidPositionError,
      );
    });

    it("Should throw an error if from is out of the board", () => {
      const { game } = setup();

      expect(() => game.validateMovement(new Position(0, 8), TO)).toThrow(
        OutOfBoundsError,
      );
    });

    it("Should throw an error if to is out of the board", () => {
      const { game } = setup();

      expect(() => game.validateMovement(FROM, new Position(-1, 0))).toThrow(
        OutOfBoundsError,
      );
    });

    it("Should throw an error if there is no piece to move", () => {
      const { game } = setup();

      expect(() => game.validateMovement(new Position(4, 4), TO)).toThrow(
        NoPieceFoundError,
      );
    });

    it.each(TURNS)(
      "Should throw an error on the turn of %s if the piece is %s",
      (turn) => {
        const { game, board, enemy } = setup(turn);
        const from = new Position(4, 4);
        board.placePieceAt(enemy, from);

        expect(() => game.validateMovement(from, TO)).toThrow(InvalidTurnError);
      },
    );

    it("Should throw an error if the target is an own piece", () => {
      const { game, board, ally } = setup();
      board.placePieceAt(ally, TO);

      expect(() => game.validateMovement(FROM, TO)).toThrow(
        CannotCaptureOwnPieceError,
      );
    });

    it.each(TURNS)("Should return the %s piece and the %s target", (turn) => {
      const { game, board, rook, enemy } = setup(turn);
      board.placePieceAt(enemy, TO);

      const { currentPiece, targetPiece } = game.validateMovement(FROM, TO);

      expect(currentPiece).toBe(rook);
      expect(targetPiece).toBe(enemy);
    });

    it("Should return a null target if the square is empty", () => {
      const { game, rook } = setup();

      expect(game.validateMovement(FROM, TO)).toEqual({
        currentPiece: rook,
        targetPiece: null,
      });
    });
  });

  describe("move", () => {
    it("Should throw an error if the movement is not valid", () => {
      const { game } = setup();

      expect(() => game.move(new Position(4, 4), TO)).toThrow(
        NoPieceFoundError,
      );
    });

    it("Should throw an error if the target is occupied", () => {
      const { game, board, rook, enemy } = setup();
      board.placePieceAt(enemy, TO);

      expect(() => game.move(FROM, TO)).toThrow(InvalidMoveError);
      expect(board.getPieceAt(FROM)).toBe(rook);
      expect(board.getPieceAt(TO)).toBe(enemy);
      expect(game.turn.isWhite()).toBe(true);
    });

    it("Should throw an error if the piece cannot move to the target", () => {
      const { game, board, rook } = setup();

      expect(() => game.move(FROM, new Position(1, 4))).toThrow(
        InvalidMoveError,
      );
      expect(board.getPieceAt(FROM)).toBe(rook);
      expect(game.turn.isWhite()).toBe(true);
    });

    it.each(TURNS)(
      "Should move a %s piece and pass the turn to %s",
      (turn, next) => {
        const { game, rook } = setup(turn);

        game.move(FROM, TO);

        expect(game.board.getPieceAt(FROM)).toBeNull();
        expect(game.board.getPieceAt(TO)).toBe(rook);
        expect(game.turn.value).toBe(next);
      },
    );

    it("Should throw an error if it leaves the king in check", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["ROOK", "BLACK", 4, 0],
        ["BISHOP", "WHITE", 4, 5],
      ]);
      const board = game.board.toJSON();

      expect(() =>
        game.move(new Position(4, 5), new Position(3, 4)),
      ).toThrow(KingInCheckError);
      expect(game.board.toJSON()).toEqual(board);
      expect(game.turn.isWhite()).toBe(true);
    });
  });

  describe("capture", () => {
    it("Should throw an error if the movement is not valid", () => {
      const { game } = setup();

      expect(() => game.capture(new Position(4, 4), TO)).toThrow(
        NoPieceFoundError,
      );
    });

    it("Should throw an error if the piece cannot capture the target", () => {
      const { game, board, rook, enemy } = setup();
      const to = new Position(1, 4);
      board.placePieceAt(enemy, to);

      expect(() => game.capture(FROM, to)).toThrow(InvalidCaptureError);
      expect(board.getPieceAt(FROM)).toBe(rook);
      expect(board.getPieceAt(to)).toBe(enemy);
      expect(enemy.status).toBe("ACTIVE");
      expect(game.capturedPieces).toEqual({ WHITE: [], BLACK: [] });
      expect(game.turn.isWhite()).toBe(true);
    });

    it.each(TURNS)(
      "Should let a %s piece capture a %s piece and pass the turn",
      (turn, enemyColor) => {
        const { game, board, rook, enemy } = setup(turn);
        board.placePieceAt(enemy, TO);

        game.capture(FROM, TO);

        expect(game.board.getPieceAt(FROM)).toBeNull();
        expect(game.board.getPieceAt(TO)).toBe(rook);
        expect(enemy.status).toBe("CAPTURED");
        expect(game.capturedPieces[enemyColor]).toEqual([enemy]);
        expect(game.capturedPieces[turn]).toEqual([]);
        expect(game.turn.value).toBe(enemyColor);
      },
    );

    it("Should not store a captured piece if the target is empty", () => {
      const { game, rook } = setup();
      jest.spyOn(rook, "canCapture").mockReturnValue(true);

      game.capture(FROM, TO);

      expect(game.board.getPieceAt(TO)).toBe(rook);
      expect(game.capturedPieces).toEqual({ WHITE: [], BLACK: [] });
      expect(game.turn.isBlack()).toBe(true);
    });

    it("Should throw an error if it leaves the king in check", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["ROOK", "BLACK", 4, 0],
        ["BISHOP", "WHITE", 4, 5],
        ["PAWN", "BLACK", 3, 4],
      ]);
      const board = game.board.toJSON();

      expect(() =>
        game.capture(new Position(4, 5), new Position(3, 4)),
      ).toThrow(KingInCheckError);
      expect(game.board.toJSON()).toEqual(board);
      expect(game.turn.isWhite()).toBe(true);
    });
  });

  describe("getLegalMoves", () => {
    it("Should return the squares that the piece can reach", () => {
      const game = new Game("1", Game.createInitialState());

      expect(game.getLegalMoves(new Position(4, 6))).toEqual([
        new Position(4, 4),
        new Position(4, 5),
      ]);
    });

    it("Should include captures and exclude own pieces", () => {
      const game = createGame("WHITE", [
        ["PAWN", "WHITE", 4, 4],
        ["ROOK", "BLACK", 3, 3],
        ["ROOK", "WHITE", 5, 3],
        ["ROOK", "BLACK", 4, 3],
      ]);

      expect(game.getLegalMoves(new Position(4, 4))).toEqual([
        new Position(3, 3),
      ]);
    });

    it("Should return no moves out of the board", () => {
      expect(setup().game.getLegalMoves(new Position(0, 8))).toEqual([]);
    });

    it("Should return no moves for an empty square", () => {
      expect(setup().game.getLegalMoves(new Position(4, 4))).toEqual([]);
    });

    it("Should return no moves for a piece of the other player", () => {
      const { game, board, enemy } = setup();
      const from = new Position(4, 4);
      board.placePieceAt(enemy, from);

      expect(game.getLegalMoves(from)).toEqual([]);
    });

    it("Should keep a pinned piece on the line of the attack", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["ROOK", "WHITE", 4, 5],
        ["ROOK", "BLACK", 4, 3],
      ]);

      expect(game.getLegalMoves(new Position(4, 5))).toEqual([
        new Position(4, 3),
        new Position(4, 4),
        new Position(4, 6),
      ]);
    });

    it("Should only return moves that end a check", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["ROOK", "WHITE", 0, 5],
        ["ROOK", "BLACK", 4, 0],
      ]);

      expect(game.getLegalMoves(new Position(0, 5))).toEqual([
        new Position(4, 5),
      ]);
    });

    it("Should not let the king retreat along the line of the attack", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 6],
        ["ROOK", "BLACK", 4, 0],
      ]);

      expect(game.getLegalMoves(new Position(4, 6))).not.toContainEqual(
        new Position(4, 7),
      );
    });

    it("Should not change the board", () => {
      const game = new Game("1", Game.createInitialState());
      const board = game.board.toJSON();

      game.getLegalMoves(new Position(1, 7));

      expect(game.board.toJSON()).toEqual(board);
    });
  });

  describe("isInCheck", () => {
    it("Should return true if the king of the turn is attacked", () => {
      expect(createGame("BLACK", BACK_RANK_MATE).isInCheck()).toBe(true);
    });

    it("Should return false if the king of the turn is not attacked", () => {
      expect(createGame("WHITE", BACK_RANK_MATE).isInCheck()).toBe(false);
    });
  });

  describe("isCheckmate", () => {
    it("Should return true if a check cannot be ended", () => {
      expect(createGame("BLACK", BACK_RANK_MATE).isCheckmate()).toBe(true);
    });

    it("Should return false if the check can be ended", () => {
      const game = createGame("BLACK", [
        ...BACK_RANK_MATE,
        ["ROOK", "BLACK", 3, 5],
      ]);

      expect(game.isCheckmate()).toBe(false);
    });

    it("Should return false if there are no moves but no check", () => {
      expect(createGame("BLACK", STALEMATE).isCheckmate()).toBe(false);
    });
  });

  describe("isStalemate", () => {
    it("Should return true if there are no moves and no check", () => {
      expect(createGame("BLACK", STALEMATE).isStalemate()).toBe(true);
    });

    it("Should return false if there is a move", () => {
      const game = createGame("BLACK", [...STALEMATE, ["PAWN", "BLACK", 0, 1]]);

      expect(game.isStalemate()).toBe(false);
    });

    it("Should return false if there is a check", () => {
      expect(createGame("BLACK", BACK_RANK_MATE).isStalemate()).toBe(false);
    });
  });

  describe("status after a turn", () => {
    it("Should keep playing if the opponent has moves", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["KING", "BLACK", 4, 0],
        ["ROOK", "WHITE", 0, 7],
      ]);

      game.move(new Position(0, 7), new Position(0, 0));

      expect(game.status).toBe("PLAYING");
    });

    it("Should finish the game with a checkmate by a move", () => {
      const game = createGame("WHITE", [
        ["KING", "BLACK", 6, 0],
        ["PAWN", "BLACK", 5, 1],
        ["PAWN", "BLACK", 6, 1],
        ["PAWN", "BLACK", 7, 1],
        ["KING", "WHITE", 6, 7],
        ["ROOK", "WHITE", 0, 7],
      ]);

      game.move(new Position(0, 7), new Position(0, 0));

      expect(game.status).toBe("CHECKMATE");
      expect(() =>
        game.move(new Position(5, 1), new Position(5, 2)),
      ).toThrow(GameIsFinishedError);
    });

    it("Should finish the game with a checkmate by a capture", () => {
      const game = createGame("WHITE", [
        ["KING", "BLACK", 4, 0],
        ["QUEEN", "BLACK", 3, 0],
        ["PAWN", "BLACK", 5, 1],
        ["KING", "WHITE", 4, 2],
        ["QUEEN", "WHITE", 5, 7],
      ]);

      game.capture(new Position(5, 7), new Position(5, 1));

      expect(game.status).toBe("CHECKMATE");
    });

    it("Should draw the game with a stalemate", () => {
      const game = createGame("WHITE", [
        ["KING", "BLACK", 7, 0],
        ["KING", "WHITE", 6, 2],
        ["QUEEN", "WHITE", 5, 7],
      ]);

      game.move(new Position(5, 7), new Position(5, 1));

      expect(game.status).toBe("DRAW");
      expect(game.drawReason).toBe("STALEMATE");
    });
  });

  describe("castling", () => {
    const pieces: PiecePlacement[] = [
      ["KING", "WHITE", 4, 7],
      ["ROOK", "WHITE", 0, 7],
      ["ROOK", "WHITE", 7, 7],
      ["KING", "BLACK", 4, 0],
      ["ROOK", "BLACK", 0, 0],
      ["ROOK", "BLACK", 7, 0],
    ];

    it.each<[TColorValue, number, number, number, number]>([
      ["WHITE", 7, 6, 7, 5],
      ["WHITE", 7, 2, 0, 3],
      ["BLACK", 0, 6, 7, 5],
      ["BLACK", 0, 2, 0, 3],
    ])(
      "Should move the %s king and rook on row %i to column %i",
      (color, row, kingTo, rookFrom, rookTo) => {
        const game = createGame(color, pieces);

        game.move(new Position(4, row), new Position(kingTo, row));

        const typeAt = (x: number) =>
          game.board.getPieceAt(new Position(x, row))?.type ?? null;

        expect(typeAt(kingTo)).toBe("KING");
        expect(typeAt(rookTo)).toBe("ROOK");
        expect(typeAt(4)).toBeNull();
        expect(typeAt(rookFrom)).toBeNull();
        expect(game.castlingRights.value[color]).toEqual({
          kingSide: false,
          queenSide: false,
        });
      },
    );

    it("Should be a legal move of the king", () => {
      const moves = createGame("WHITE", pieces).getLegalMoves(
        new Position(4, 7),
      );

      expect(moves).toContainEqual(new Position(6, 7));
      expect(moves).toContainEqual(new Position(2, 7));
    });

    it("Should lose the right after the rook moves and returns", () => {
      const game = createGame("WHITE", pieces);

      game.move(new Position(7, 7), new Position(7, 6));
      game.move(new Position(4, 0), new Position(4, 1));
      game.move(new Position(7, 6), new Position(7, 7));
      game.move(new Position(4, 1), new Position(4, 0));

      const moves = game.getLegalMoves(new Position(4, 7));

      expect(moves).not.toContainEqual(new Position(6, 7));
      expect(moves).toContainEqual(new Position(2, 7));
    });

    it("Should lose the right after the rook is captured", () => {
      const game = createGame("BLACK", pieces);

      game.capture(new Position(7, 0), new Position(7, 7));

      expect(game.castlingRights.value).toEqual({
        WHITE: { kingSide: false, queenSide: true },
        BLACK: { kingSide: false, queenSide: true },
      });
    });
  });

  describe("en passant", () => {
    const pieces: PiecePlacement[] = [
      ["KING", "WHITE", 4, 7],
      ["KING", "BLACK", 4, 0],
      ["PAWN", "WHITE", 4, 3],
      ["PAWN", "BLACK", 3, 1],
      ["PAWN", "BLACK", 0, 1],
    ];
    const from = new Position(4, 3);
    const to = new Position(3, 2);

    function createEnPassantGame(extraPieces: PiecePlacement[] = []) {
      const game = createGame("BLACK", [...pieces, ...extraPieces]);
      game.move(new Position(3, 1), new Position(3, 3));

      return game;
    }

    it("Should set the target after a pawn moves two squares", () => {
      expect(createEnPassantGame().enPassantTarget).toEqual(to);
    });

    it.each(["move", "capture"] as const)(
      "Should capture the pawn through %s",
      (action) => {
        const game = createEnPassantGame();

        game[action](from, to);

        expect(game.board.getPieceAt(to)?.type).toBe("PAWN");
        expect(game.board.getPieceAt(new Position(3, 3))).toBeNull();
        expect(game.capturedPieces.BLACK).toHaveLength(1);
        expect(game.capturedPieces.BLACK[0].status).toBe("CAPTURED");
        expect(game.enPassantTarget).toBeNull();
      },
    );

    it("Should be a legal move of the pawn", () => {
      expect(createEnPassantGame().getLegalMoves(from)).toContainEqual(to);
    });

    it("Should only be available in the next turn", () => {
      const game = createEnPassantGame();

      game.move(new Position(4, 7), new Position(4, 6));
      game.move(new Position(0, 1), new Position(0, 2));

      expect(game.enPassantTarget).toBeNull();
      expect(() => game.capture(from, to)).toThrow(InvalidCaptureError);
    });

    it("Should not be available to other pieces", () => {
      const game = createEnPassantGame([["ROOK", "WHITE", 7, 2]]);

      game.move(new Position(7, 2), to);

      expect(game.board.getPieceAt(new Position(3, 3))?.type).toBe("PAWN");
    });

    it("Should throw an error if it leaves the king in check", () => {
      const game = createGame("BLACK", [
        ["KING", "WHITE", 7, 3],
        ["KING", "BLACK", 4, 0],
        ["PAWN", "WHITE", 4, 3],
        ["PAWN", "BLACK", 3, 1],
        ["ROOK", "BLACK", 0, 3],
      ]);
      game.move(new Position(3, 1), new Position(3, 3));

      expect(() => game.capture(from, to)).toThrow(KingInCheckError);
      expect(game.board.getPieceAt(new Position(3, 3))?.type).toBe("PAWN");
      expect(game.capturedPieces.BLACK).toEqual([]);
    });
  });

  describe("promotion", () => {
    const pieces: PiecePlacement[] = [
      ["KING", "WHITE", 4, 7],
      ["KING", "BLACK", 4, 2],
      ["PAWN", "WHITE", 0, 1],
      ["ROOK", "BLACK", 1, 0],
    ];
    const from = new Position(0, 1);
    const to = new Position(0, 0);

    it.each(PROMOTION_TYPES)("Should promote a pawn to a %s", (type) => {
      const game = createGame("WHITE", pieces);

      game.move(from, to, type);

      expect(game.board.getPieceAt(to)).toMatchObject({
        type,
        status: "PROMOTED",
        color: { value: "WHITE" },
      });
    });

    it("Should promote to a queen by default", () => {
      const game = createGame("WHITE", pieces);

      game.move(from, to);

      expect(game.board.getPieceAt(to)?.type).toBe("QUEEN");
    });

    it("Should promote a pawn that captures", () => {
      const game = createGame("WHITE", pieces);
      const target = new Position(1, 0);

      game.capture(from, target, "KNIGHT");

      expect(game.board.getPieceAt(target)?.type).toBe("KNIGHT");
      expect(game.capturedPieces.BLACK).toHaveLength(1);
    });

    it("Should promote a black pawn", () => {
      const game = createGame("BLACK", [
        ["KING", "WHITE", 4, 5],
        ["KING", "BLACK", 4, 0],
        ["PAWN", "BLACK", 0, 6],
      ]);
      const target = new Position(0, 7);

      game.move(new Position(0, 6), target, "ROOK");

      expect(game.board.getPieceAt(target)).toMatchObject({
        type: "ROOK",
        color: { value: "BLACK" },
      });
    });

    it("Should not promote a pawn before the last row", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["KING", "BLACK", 4, 2],
        ["PAWN", "WHITE", 0, 2],
      ]);

      game.move(new Position(0, 2), from, "QUEEN");

      expect(game.board.getPieceAt(from)?.type).toBe("PAWN");
    });

    it("Should not promote other pieces", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["KING", "BLACK", 4, 2],
        ["ROOK", "WHITE", 0, 1],
      ]);

      game.move(from, to, "QUEEN");

      expect(game.board.getPieceAt(to)?.type).toBe("ROOK");
    });

    it("Should consider the promoted piece for a checkmate", () => {
      const game = createGame("WHITE", [
        ["KING", "BLACK", 6, 0],
        ["PAWN", "BLACK", 5, 1],
        ["PAWN", "BLACK", 6, 1],
        ["PAWN", "BLACK", 7, 1],
        ["KING", "WHITE", 6, 7],
        ["PAWN", "WHITE", 0, 1],
      ]);

      game.move(from, to);

      expect(game.status).toBe("CHECKMATE");
    });
  });

  describe("isFinished", () => {
    it.each<TGameStatus>(["NOT_STARTED", "PLAYING"])(
      "Should return false if the status is %s",
      (status) => {
        const { game } = setup();
        game.status = status;

        expect(game.isFinished()).toBe(false);
      },
    );

    it.each(FINISHED_STATUSES)(
      "Should return true if the status is %s",
      (status) => {
        const { game } = setup();
        game.status = status;

        expect(game.isFinished()).toBe(true);
      },
    );
  });

  describe("resign", () => {
    it.each(TURNS)("Should let %s resign and %s win", (color, winner) => {
      const { game } = setup();

      game.resign(new Color(color));

      expect(game.status).toBe("RESIGNED");
      expect(game.winner).toEqual(new Color(winner));
    });

    it("Should throw an error if the game is not being played", () => {
      const { game } = setup();
      game.status = "DRAW";

      expect(() => game.resign(new Color("WHITE"))).toThrow(
        GameIsFinishedError,
      );
      expect(game.winner).toBeNull();
    });
  });

  describe("offerDraw", () => {
    it("Should store the offer", () => {
      const { game } = setup();

      game.offerDraw(new Color("BLACK"));

      expect(game.drawOfferedBy).toEqual(new Color("BLACK"));
      expect(game.status).toBe("PLAYING");
    });

    it("Should throw an error if the player already offered", () => {
      const { game } = setup();
      game.offerDraw(new Color("WHITE"));

      expect(() => game.offerDraw(new Color("WHITE"))).toThrow(
        DrawAlreadyOfferedError,
      );
    });

    it("Should draw the game if the opponent already offered", () => {
      const { game } = setup();
      game.offerDraw(new Color("WHITE"));

      game.offerDraw(new Color("BLACK"));

      expect(game.status).toBe("DRAW");
      expect(game.drawReason).toBe("AGREEMENT");
      expect(game.winner).toBeNull();
      expect(game.drawOfferedBy).toBeNull();
    });

    it("Should throw an error if the game is not being played", () => {
      const { game } = setup();
      game.status = "NOT_STARTED";

      expect(() => game.offerDraw(new Color("WHITE"))).toThrow(
        GameNotStartedError,
      );
    });

    it("Should keep the offer after a move of the player that offered", () => {
      const { game } = setup();
      game.offerDraw(new Color("WHITE"));

      game.board.placePieceAt(
        new Pawn(new Color("BLACK")),
        new Position(5, 1),
      );
      game.move(FROM, TO);

      expect(game.drawOfferedBy).toEqual(new Color("WHITE"));
    });

    it("Should remove the offer after a move of the opponent", () => {
      const { game, board, enemy } = setup();
      board.placePieceAt(enemy, new Position(5, 1));
      game.offerDraw(new Color("BLACK"));

      game.move(FROM, TO);

      expect(game.drawOfferedBy).toBeNull();
      expect(game.status).toBe("PLAYING");
    });
  });

  describe("validateDrawOffer", () => {
    it("Should accept the opponent of the player that offered", () => {
      const { game } = setup();
      game.offerDraw(new Color("WHITE"));

      expect(() => game.validateDrawOffer(new Color("BLACK"))).not.toThrow();
    });

    it("Should throw an error if there is no offer", () => {
      expect(() =>
        setup().game.validateDrawOffer(new Color("WHITE")),
      ).toThrow(DrawNotOfferedError);
    });

    it("Should throw an error for the player that offered", () => {
      const { game } = setup();
      game.offerDraw(new Color("WHITE"));

      expect(() => game.validateDrawOffer(new Color("WHITE"))).toThrow(
        DrawNotOfferedError,
      );
    });

    it("Should throw an error if the game is not being played", () => {
      const { game } = setup();
      game.status = "CHECKMATE";

      expect(() => game.validateDrawOffer(new Color("WHITE"))).toThrow(
        GameIsFinishedError,
      );
    });
  });

  describe("acceptDraw", () => {
    it("Should draw the game", () => {
      const { game } = setup();
      game.offerDraw(new Color("WHITE"));

      game.acceptDraw(new Color("BLACK"));

      expect(game.status).toBe("DRAW");
      expect(game.winner).toBeNull();
      expect(game.drawOfferedBy).toBeNull();
    });

    it("Should throw an error if there is no offer", () => {
      const { game } = setup();

      expect(() => game.acceptDraw(new Color("BLACK"))).toThrow(
        DrawNotOfferedError,
      );
      expect(game.status).toBe("PLAYING");
    });
  });

  describe("declineDraw", () => {
    it("Should remove the offer and keep playing", () => {
      const { game } = setup();
      game.offerDraw(new Color("WHITE"));

      game.declineDraw(new Color("BLACK"));

      expect(game.status).toBe("PLAYING");
      expect(game.drawOfferedBy).toBeNull();
    });

    it("Should throw an error if there is no offer", () => {
      expect(() => setup().game.declineDraw(new Color("BLACK"))).toThrow(
        DrawNotOfferedError,
      );
    });
  });

  describe("winner", () => {
    it.each(TURNS)("Should be %s after a checkmate of %s", (color, other) => {
      const row = color === "WHITE" ? 0 : 7;
      const pawnRow = color === "WHITE" ? 1 : 6;
      const game = createGame(color, [
        ["KING", other, 6, row],
        ["PAWN", other, 5, pawnRow],
        ["PAWN", other, 6, pawnRow],
        ["PAWN", other, 7, pawnRow],
        ["KING", color, 4, 4],
        ["ROOK", color, 0, 3],
      ]);

      game.move(new Position(0, 3), new Position(0, row));

      expect(game.status).toBe("CHECKMATE");
      expect(game.winner).toEqual(new Color(color));
    });

    it("Should be null after a stalemate", () => {
      const game = createGame("WHITE", [
        ["KING", "BLACK", 7, 0],
        ["KING", "WHITE", 6, 2],
        ["QUEEN", "WHITE", 5, 7],
      ]);

      game.move(new Position(5, 7), new Position(5, 1));

      expect(game.winner).toBeNull();
    });
  });

  describe("insufficient material", () => {
    it("Should draw the game after the last piece is captured", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 4],
        ["KING", "BLACK", 0, 0],
        ["ROOK", "BLACK", 5, 4],
      ]);

      game.capture(new Position(4, 4), new Position(5, 4));

      expect(game.isInsufficientMaterial()).toBe(true);
      expect(game.status).toBe("DRAW");
      expect(game.drawReason).toBe("INSUFFICIENT_MATERIAL");
    });
  });

  describe("fifty moves", () => {
    const pieces: PiecePlacement[] = [
      ["KING", "WHITE", 4, 7],
      ["KING", "BLACK", 4, 0],
      ["ROOK", "WHITE", 0, 6],
      ["PAWN", "WHITE", 7, 6],
      ["PAWN", "BLACK", 1, 5],
    ];

    it.each([
      [98, "PLAYING", null],
      [99, "DRAW", "FIFTY_MOVES"],
    ])("Should turn %i halfmoves into %s", (halfmoveClock, status, reason) => {
      const game = createGame("WHITE", pieces);
      game.halfmoveClock = halfmoveClock;

      game.move(new Position(0, 6), new Position(0, 4));

      expect(game.halfmoveClock).toBe(halfmoveClock + 1);
      expect(game.status).toBe(status);
      expect(game.drawReason).toBe(reason);
    });

    it("Should restart after a pawn move", () => {
      const game = createGame("WHITE", pieces);
      game.halfmoveClock = 99;

      game.move(new Position(7, 6), new Position(7, 5));

      expect(game.halfmoveClock).toBe(0);
      expect(game.status).toBe("PLAYING");
    });

    it("Should restart after a capture", () => {
      const game = createGame("WHITE", [...pieces, ["ROOK", "BLACK", 0, 1]]);
      game.halfmoveClock = 99;

      game.capture(new Position(0, 6), new Position(0, 1));

      expect(game.halfmoveClock).toBe(0);
      expect(game.positionHistory).toHaveLength(1);
      expect(game.status).toBe("PLAYING");
    });

    it("Should prefer a checkmate", () => {
      const game = createGame("WHITE", [
        ["KING", "BLACK", 6, 0],
        ["PAWN", "BLACK", 5, 1],
        ["PAWN", "BLACK", 6, 1],
        ["PAWN", "BLACK", 7, 1],
        ["KING", "WHITE", 6, 7],
        ["ROOK", "WHITE", 0, 7],
      ]);
      game.halfmoveClock = 99;

      game.move(new Position(0, 7), new Position(0, 0));

      expect(game.status).toBe("CHECKMATE");
    });
  });

  describe("threefold repetition", () => {
    function shuffleKnights(game: Game) {
      game.move(new Position(6, 7), new Position(5, 5));
      game.move(new Position(6, 0), new Position(5, 2));
      game.move(new Position(5, 5), new Position(6, 7));
      game.move(new Position(5, 2), new Position(6, 0));
    }

    it("Should draw the game the third time a position happens", () => {
      const game = new Game("1", Game.createInitialState());
      game.start();

      shuffleKnights(game);
      expect(game.status).toBe("PLAYING");

      shuffleKnights(game);
      expect(game.status).toBe("DRAW");
      expect(game.drawReason).toBe("THREEFOLD_REPETITION");
      expect(game.winner).toBeNull();
    });

    it("Should restart after a pawn move", () => {
      const game = new Game("1", Game.createInitialState());
      game.start();
      shuffleKnights(game);

      game.move(new Position(0, 6), new Position(0, 5));

      expect(game.positionHistory).toHaveLength(1);
    });

    it("Should consider the castling rights", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["ROOK", "WHITE", 7, 7],
        ["KING", "BLACK", 4, 0],
      ]);
      const shuffle = () => {
        game.move(new Position(7, 7), new Position(7, 6));
        game.move(new Position(4, 0), new Position(3, 0));
        game.move(new Position(7, 6), new Position(7, 7));
        game.move(new Position(3, 0), new Position(4, 0));
      };
      game.status = "NOT_STARTED";
      game.start();

      shuffle();
      shuffle();

      expect(game.status).toBe("PLAYING");
    });

    it("Should only consider an en passant that can be captured", () => {
      const pieces: PiecePlacement[] = [
        ["KING", "WHITE", 4, 7],
        ["KING", "BLACK", 4, 0],
        ["PAWN", "BLACK", 3, 1],
      ];
      const getLastKey = (extraPieces: PiecePlacement[]) => {
        const game = createGame("BLACK", [...pieces, ...extraPieces]);
        game.move(new Position(3, 1), new Position(3, 3));

        return game.positionHistory[game.positionHistory.length - 1];
      };

      expect(getLastKey([["PAWN", "WHITE", 4, 3]])).toContain('{"x":3,"y":2}');
      expect(getLastKey([["PAWN", "WHITE", 7, 3]])).toContain("null");
    });
  });

  describe("lastMove", () => {
    it("Should be null before any move", () => {
      expect(setup().game.lastMove).toBeNull();
    });

    it("Should store a move", () => {
      const { game } = setup();

      game.move(FROM, TO);

      expect(game.lastMove?.toJSON()).toEqual({
        from: FROM.toJSON(),
        to: TO.toJSON(),
        type: "MOVE",
      });
    });

    it("Should store a capture", () => {
      const { game, enemy } = setup();
      game.board.placePieceAt(enemy, TO);

      game.capture(FROM, TO);

      expect(game.lastMove?.type).toBe("CAPTURE");
    });

    it("Should store an en passant as a capture", () => {
      const game = createGame("BLACK", [
        ["KING", "WHITE", 4, 7],
        ["KING", "BLACK", 4, 0],
        ["PAWN", "WHITE", 4, 3],
        ["PAWN", "BLACK", 3, 1],
      ]);
      game.move(new Position(3, 1), new Position(3, 3));

      game.capture(new Position(4, 3), new Position(3, 2));

      expect(game.lastMove?.type).toBe("CAPTURE");
    });

    it("Should store a castling", () => {
      const game = createGame("WHITE", [
        ["KING", "WHITE", 4, 7],
        ["ROOK", "WHITE", 7, 7],
        ["KING", "BLACK", 4, 0],
      ]);

      game.move(new Position(4, 7), new Position(6, 7));

      expect(game.lastMove?.type).toBe("CASTLE");
    });

    it.each(["move", "capture"] as const)(
      "Should store a promotion through %s",
      (action) => {
        const game = createGame("WHITE", [
          ["KING", "WHITE", 4, 7],
          ["KING", "BLACK", 4, 2],
          ["PAWN", "WHITE", 0, 1],
          ["ROOK", "BLACK", 1, 0],
        ]);
        const to = action === "move" ? new Position(0, 0) : new Position(1, 0);

        game[action](new Position(0, 1), to);

        expect(game.lastMove?.type).toBe("PROMOTION");
      },
    );

    it("Should not change after an invalid move", () => {
      const { game } = setup();

      expect(() => game.move(FROM, new Position(1, 4))).toThrow();
      expect(game.lastMove).toBeNull();
    });
  });

  describe("toJSON", () => {
    it("Should return null if there is no winner or draw offer", () => {
      expect(setup().game.toJSON()).toMatchObject({
        winner: null,
        drawOfferedBy: null,
        drawReason: null,
        isInCheck: false,
        lastMove: null,
      });
    });

    it("Should return the draw reason", () => {
      const { game } = setup();
      game.offerDraw(new Color("WHITE"));
      game.acceptDraw(new Color("BLACK"));

      expect(game.toJSON().drawReason).toBe("AGREEMENT");
    });

    it("Should return if the king of the turn is in check", () => {
      const game = createGame("BLACK", BACK_RANK_MATE);

      expect(game.toJSON().isInCheck).toBe(true);
    });

    it("Should return the draw offer", () => {
      const { game } = setup();
      game.offerDraw(new Color("BLACK"));

      expect(game.toJSON().drawOfferedBy).toEqual({ value: "BLACK" });
    });

    it("Should return the winner", () => {
      const { game } = setup();
      game.resign(new Color("BLACK"));

      expect(game.toJSON().winner).toEqual({ value: "WHITE" });
    });
  });
});
