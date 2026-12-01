import { TColorValue, TGameStatus } from "@websocket-chess/shared";

import { InvalidPositionError } from "../errors/invalid-position";
import { OutOfBoundsError } from "../errors/out-of-bounds";
import { NoPieceFoundError } from "../errors/no-piece-found";
import { InvalidTurnError } from "../errors/invalid-turn";
import { CannotCaptureOwnPieceError } from "../errors/cannot-capture-own-piece";
import { InvalidMoveError } from "../errors/invalid-move";
import { InvalidCaptureError } from "../errors/invalid-capture";
import { GameAlreadyStartedError } from "../errors/game-already-started";
import { GameNotStartedError } from "../errors/game-not-started";
import { GameIsFinishedError } from "../errors/game-is-finished";

import { Board } from "../objects/board.object";
import { Color } from "../objects/color.object";
import { Piece } from "../objects/piece.object";
import { Position } from "../objects/position.object";
import { DefaultBoard } from "../objects/boards/default.object";

export interface IGameState {
  board: Board;
  turn: Color;
  capturedPieces: Record<TColorValue, Piece[]>;
  status: TGameStatus;
  version: number;
}

export class Game {
  readonly id: string;
  readonly version: number;

  board: Board;
  turn: Color;
  capturedPieces: Record<TColorValue, Piece[]>;
  status: TGameStatus;

  constructor(id: string, state: IGameState) {
    this.id = id;
    this.board = state.board;
    this.turn = state.turn;
    this.capturedPieces = state.capturedPieces;
    this.status = state.status;
    this.version = state.version;
  }

  static createInitialState(): IGameState {
    return {
      board: new DefaultBoard(),
      turn: new Color("WHITE"),
      capturedPieces: { WHITE: [], BLACK: [] },
      status: "NOT_STARTED",
      version: 0,
    };
  }

  public start(): void {
    if (this.status !== "NOT_STARTED") {
      throw new GameAlreadyStartedError();
    }

    this.status = "PLAYING";
  }

  validateStatus(): void {
    if (this.status === "NOT_STARTED") {
      throw new GameNotStartedError();
    }

    if (this.status !== "PLAYING") {
      throw new GameIsFinishedError();
    }
  }

  validateTurn(color: Color): void {
    if (!this.turn.equals(color)) {
      throw new InvalidTurnError();
    }
  }

  validateMovement(
    from: Position,
    to: Position,
  ): { currentPiece: Piece; targetPiece: Piece | null } {
    this.validateStatus();

    if (!(from instanceof Position) || !(to instanceof Position)) {
      throw new InvalidPositionError();
    }

    if (!from.isInsideBoard() || !to.isInsideBoard()) {
      throw new OutOfBoundsError();
    }

    const currentPiece = this.board.getPieceAt(from);

    if (!currentPiece) {
      throw new NoPieceFoundError();
    }

    if (this.turn.isWhite() && !currentPiece.color.isWhite()) {
      throw new InvalidTurnError();
    }

    if (this.turn.isBlack() && !currentPiece.color.isBlack()) {
      throw new InvalidTurnError();
    }

    const targetPiece = this.board.getPieceAt(to);
    if (targetPiece && !currentPiece.isEnemy(targetPiece)) {
      throw new CannotCaptureOwnPieceError();
    }

    return { currentPiece, targetPiece };
  }

  public move(from: Position, to: Position): void {
    const { currentPiece, targetPiece } = this.validateMovement(from, to);

    if (targetPiece || !currentPiece.canMove(from, to, this.board)) {
      throw new InvalidMoveError();
    }

    this.board.movePieceTo(from, to);
    this.switchTurn();
  }

  public capture(from: Position, to: Position): void {
    const { currentPiece, targetPiece } = this.validateMovement(from, to);

    if (!currentPiece.canCapture(from, to, this.board)) {
      throw new InvalidCaptureError();
    }

    if (targetPiece) {
      targetPiece.setStatus("CAPTURED");
      const oppositePlayerColor = this.turn.isWhite() ? "BLACK" : "WHITE";
      this.capturedPieces[oppositePlayerColor].push(targetPiece);
    }

    this.board.capturePieceAt(from, to);
    this.switchTurn();
  }

  public isCheckmate(): boolean {
    const whitePieceTypes = this.capturedPieces["WHITE"].map(
      (piece) => piece.type,
    );
    const blackPieceTypes = this.capturedPieces["BLACK"].map(
      (piece) => piece.type,
    );

    return whitePieceTypes.includes("KING") || blackPieceTypes.includes("KING");
  }

  private switchTurn(): void {
    this.turn = this.turn.isWhite() ? new Color("BLACK") : new Color("WHITE");
  }

  public toJSON() {
    return {
      id: this.id,
      board: this.board.toJSON(),
      turn: this.turn.toJSON(),
      capturedPieces: this.capturedPieces,
      status: this.status,
    };
  }
}
