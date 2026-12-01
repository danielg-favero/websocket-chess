import { TColorValue, TGameStatus } from "@websocket-chess/shared";

import { Game } from "./game.entity";

import { CannotCaptureOwnPieceError } from "../errors/cannot-capture-own-piece";
import { GameAlreadyStartedError } from "../errors/game-already-started";
import { GameIsFinishedError } from "../errors/game-is-finished";
import { GameNotStartedError } from "../errors/game-not-started";
import { InvalidCaptureError } from "../errors/invalid-capture";
import { InvalidMoveError } from "../errors/invalid-move";
import { InvalidPositionError } from "../errors/invalid-position";
import { InvalidTurnError } from "../errors/invalid-turn";
import { NoPieceFoundError } from "../errors/no-piece-found";
import { OutOfBoundsError } from "../errors/out-of-bounds";
import { Board } from "../objects/board.object";
import { Color } from "../objects/color.object";
import { King } from "../objects/pieces/king.object";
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
        const { game, board, rook } = setup(turn);

        game.move(FROM, TO);

        expect(board.getPieceAt(FROM)).toBeNull();
        expect(board.getPieceAt(TO)).toBe(rook);
        expect(game.turn.value).toBe(next);
      },
    );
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

        expect(board.getPieceAt(FROM)).toBeNull();
        expect(board.getPieceAt(TO)).toBe(rook);
        expect(enemy.status).toBe("CAPTURED");
        expect(game.capturedPieces[enemyColor]).toEqual([enemy]);
        expect(game.capturedPieces[turn]).toEqual([]);
        expect(game.turn.value).toBe(enemyColor);
      },
    );

    it("Should not store a captured piece if the target is empty", () => {
      const { game, board, rook } = setup();
      jest.spyOn(rook, "canCapture").mockReturnValue(true);

      game.capture(FROM, TO);

      expect(board.getPieceAt(TO)).toBe(rook);
      expect(game.capturedPieces).toEqual({ WHITE: [], BLACK: [] });
      expect(game.turn.isBlack()).toBe(true);
    });
  });

  describe("isCheckmate", () => {
    it("Should return false if there are no captured pieces", () => {
      expect(setup().game.isCheckmate()).toBe(false);
    });

    it("Should return false if no king was captured", () => {
      const { game, ally, enemy } = setup();
      game.capturedPieces = { WHITE: [ally], BLACK: [enemy] };

      expect(game.isCheckmate()).toBe(false);
    });

    it.each<TColorValue>(["WHITE", "BLACK"])(
      "Should return true if the %s king was captured",
      (color) => {
        const { game } = setup();
        game.capturedPieces[color].push(new King(new Color(color)));

        expect(game.isCheckmate()).toBe(true);
      },
    );
  });
});
