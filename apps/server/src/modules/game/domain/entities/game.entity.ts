import { TColorValue, TGameStatus } from "@websocket-chess/shared";

import { InvalidPositionError } from "../errors/invalid-position";
import { OutOfBoundsError } from "../errors/out-of-bounds";
import { NoPieceFoundError } from "../errors/no-piece-found";
import { InvalidTurnError } from "../errors/invalid-turn";
import { CannotCaptureOwnPieceError } from "../errors/cannot-capture-own-piece";
import { InvalidMoveError } from "../errors/invalid-move";
import { InvalidCaptureError } from "../errors/invalid-capture";
import { KingInCheckError } from "../errors/king-in-check";
import { GameAlreadyStartedError } from "../errors/game-already-started";
import { GameNotStartedError } from "../errors/game-not-started";
import { GameIsFinishedError } from "../errors/game-is-finished";

import { CASTLING_ROOK_COLUMNS } from "@modules/game/value-objects/castling";
import { TPromotionType } from "@modules/game/value-objects/promotion";

import { createPiece } from "../helpers/create-piece";
import { Board } from "../objects/board.object";
import { CastlingRights } from "../objects/castling-rights.object";
import { Color } from "../objects/color.object";
import { Piece } from "../objects/piece.object";
import { King } from "../objects/pieces/king.object";
import { Pawn } from "../objects/pieces/pawn.object";
import { Position } from "../objects/position.object";
import { DefaultBoard } from "../objects/boards/default.object";

export interface IGameState {
  board: Board;
  turn: Color;
  capturedPieces: Record<TColorValue, Piece[]>;
  status: TGameStatus;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  version: number;
}

export class Game {
  readonly id: string;
  readonly version: number;

  board: Board;
  turn: Color;
  capturedPieces: Record<TColorValue, Piece[]>;
  status: TGameStatus;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;

  constructor(id: string, state: IGameState) {
    this.id = id;
    this.board = state.board;
    this.turn = state.turn;
    this.capturedPieces = state.capturedPieces;
    this.status = state.status;
    this.castlingRights = state.castlingRights;
    this.enPassantTarget = state.enPassantTarget;
    this.version = state.version;
  }

  static createInitialState(): IGameState {
    return {
      board: new DefaultBoard(),
      turn: new Color("WHITE"),
      capturedPieces: { WHITE: [], BLACK: [] },
      status: "NOT_STARTED",
      castlingRights: CastlingRights.createInitial(),
      enPassantTarget: null,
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

  public move(
    from: Position,
    to: Position,
    promotion: TPromotionType | null = null,
  ): void {
    const { currentPiece, targetPiece } = this.validateMovement(from, to);

    if (targetPiece || !this.canReach(currentPiece, from, to)) {
      throw new InvalidMoveError();
    }

    this.play(currentPiece, from, to, promotion);
  }

  public capture(
    from: Position,
    to: Position,
    promotion: TPromotionType | null = null,
  ): void {
    const { currentPiece } = this.validateMovement(from, to);

    if (
      !currentPiece.canCapture(from, to, this.board) &&
      !this.isEnPassant(currentPiece, from, to)
    ) {
      throw new InvalidCaptureError();
    }

    this.play(currentPiece, from, to, promotion);
  }

  public getLegalMoves(from: Position): Position[] {
    if (!from.isInsideBoard()) return [];

    const piece = this.board.getPieceAt(from);

    if (!piece || !piece.color.equals(this.turn)) return [];

    return this.board.getPositions().filter((to) => {
      return (
        this.canReach(piece, from, to) &&
        !this.leavesKingInCheck(piece, from, to)
      );
    });
  }

  public isInCheck(): boolean {
    return this.board.isInCheck(this.turn);
  }

  public isCheckmate(): boolean {
    return this.isInCheck() && !this.hasLegalMoves();
  }

  public isStalemate(): boolean {
    return !this.isInCheck() && !this.hasLegalMoves();
  }

  private hasLegalMoves(): boolean {
    return this.board
      .getPositions()
      .some((from) => this.getLegalMoves(from).length > 0);
  }

  private canReach(piece: Piece, from: Position, to: Position): boolean {
    if (this.board.getPieceAt(to)) {
      return piece.canCapture(from, to, this.board);
    }

    return (
      piece.canMove(from, to, this.board) ||
      this.isCastling(piece, from, to) ||
      this.isEnPassant(piece, from, to)
    );
  }

  private isCastling(piece: Piece, from: Position, to: Position): boolean {
    return (
      piece instanceof King &&
      piece.canCastle(from, to, this.board, this.castlingRights)
    );
  }

  private isEnPassant(piece: Piece, from: Position, to: Position): boolean {
    return (
      piece instanceof Pawn &&
      piece.canCaptureEnPassant(from, to, this.enPassantTarget)
    );
  }

  private leavesKingInCheck(
    piece: Piece,
    from: Position,
    to: Position,
  ): boolean {
    return this.simulate(piece, from, to).isInCheck(this.turn);
  }

  private simulate(piece: Piece, from: Position, to: Position): Board {
    const board = this.board.clone();

    if (this.isEnPassant(piece, from, to)) {
      board.removePieceAt(new Position(to.x, from.y));
    }

    if (piece instanceof King && this.isCastling(piece, from, to)) {
      const rook = CASTLING_ROOK_COLUMNS[piece.getCastlingSide(from, to)];

      board.movePieceTo(
        new Position(rook.from, from.y),
        new Position(rook.to, from.y),
      );
    }

    board.movePieceTo(from, to);

    return board;
  }

  private play(
    piece: Piece,
    from: Position,
    to: Position,
    promotion: TPromotionType | null,
  ): void {
    const board = this.simulate(piece, from, to);

    if (board.isInCheck(this.turn)) {
      throw new KingInCheckError();
    }

    this.storeCapturedPiece(piece, from, to);
    this.board = board;
    this.promote(piece, to, promotion);

    this.castlingRights.revokeAt(from);
    this.castlingRights.revokeAt(to);
    this.enPassantTarget =
      piece instanceof Pawn ? piece.getEnPassantTarget(from, to) : null;

    this.finishTurn();
  }

  private storeCapturedPiece(piece: Piece, from: Position, to: Position): void {
    const position = this.isEnPassant(piece, from, to)
      ? new Position(to.x, from.y)
      : to;
    const capturedPiece = this.board.getPieceAt(position);

    if (!capturedPiece) return;

    capturedPiece.setStatus("CAPTURED");
    this.capturedPieces[capturedPiece.color.value].push(capturedPiece);
  }

  private promote(
    piece: Piece,
    to: Position,
    promotion: TPromotionType | null,
  ): void {
    if (!(piece instanceof Pawn) || !piece.canPromote(to)) return;

    const promotedPiece = createPiece(promotion ?? "QUEEN", piece.color);

    promotedPiece.setStatus("PROMOTED");
    this.board.placePieceAt(promotedPiece, to);
  }

  private finishTurn(): void {
    this.turn = this.turn.opposite();

    if (this.isCheckmate()) {
      this.status = "CHECKMATE";
      return;
    }

    if (this.isStalemate()) {
      this.status = "DRAW";
    }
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
