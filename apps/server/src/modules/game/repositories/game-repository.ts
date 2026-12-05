import { Prisma, PrismaClient } from "../../../generated/prisma/client";

import { IGameRepository } from "./game-repository.types";
import {
  boardSchema,
  capturedPiecesSchema,
  castlingRightsSchema,
  enPassantTargetSchema,
  lastMoveSchema,
  StoredPiece,
} from "./game-repository.schema";
import { Game, IGameState } from "../domain/entities/game.entity";
import { createPiece } from "../domain/helpers/create-piece";
import { Board } from "../domain/objects/board.object";
import { CastlingRights } from "../domain/objects/castling-rights.object";
import { Color } from "../domain/objects/color.object";
import { Move } from "../domain/objects/move.object";
import { Piece } from "../domain/objects/piece.object";
import { Position } from "../domain/objects/position.object";

export class GameRepository implements IGameRepository {
  constructor(private prisma: PrismaClient) {}

  async create(state: IGameState): Promise<Game> {
    const game = await this.prisma.game.create({ data: this.toData(state) });

    return new Game(game.id, { ...state, version: game.version });
  }

  async find(id: string): Promise<Game | null> {
    const game = await this.prisma.game.findUnique({ where: { id } });

    if (!game) {
      return null;
    }

    const { grid } = boardSchema.parse(game.board);
    const capturedPieces = capturedPiecesSchema.parse(game.capturedPieces);
    const castlingRights = castlingRightsSchema.parse(game.castlingRights);
    const enPassantTarget = enPassantTargetSchema.parse(game.enPassantTarget);
    const lastMove = lastMoveSchema.parse(game.lastMove);

    const board = new Board();
    board.grid = grid.map((row) =>
      row.map((piece) => (piece ? this.toPiece(piece) : null)),
    );

    return new Game(game.id, {
      board,
      turn: new Color(game.turn),
      capturedPieces: {
        WHITE: capturedPieces.WHITE.map((piece) => this.toPiece(piece)),
        BLACK: capturedPieces.BLACK.map((piece) => this.toPiece(piece)),
      },
      status: game.status,
      castlingRights: new CastlingRights(castlingRights),
      enPassantTarget: enPassantTarget
        ? new Position(enPassantTarget.x, enPassantTarget.y)
        : null,
      halfmoveClock: game.halfmoveClock,
      positionHistory: game.positionHistory,
      drawOfferedBy: game.drawOfferedBy ? new Color(game.drawOfferedBy) : null,
      winner: game.winner ? new Color(game.winner) : null,
      drawReason: game.drawReason,
      lastMove: lastMove
        ? new Move(
            new Position(lastMove.from.x, lastMove.from.y),
            new Position(lastMove.to.x, lastMove.to.y),
            lastMove.type,
          )
        : null,
      version: game.version,
    });
  }

  async update(id: string, game: Game): Promise<Game | null> {
    const { count } = await this.prisma.game.updateMany({
      where: { id, version: game.version },
      data: { ...this.toData(game), version: { increment: 1 } },
    });

    if (!count) {
      return null;
    }

    return new Game(id, { ...game, version: game.version + 1 });
  }

  private toData(state: Omit<IGameState, "version">) {
    return {
      board: state.board.toJSON(),
      turn: state.turn.value,
      capturedPieces: {
        WHITE: state.capturedPieces.WHITE.map((piece) => piece.toJSON()),
        BLACK: state.capturedPieces.BLACK.map((piece) => piece.toJSON()),
      },
      status: state.status,
      castlingRights: state.castlingRights.toJSON(),
      enPassantTarget: state.enPassantTarget?.toJSON() ?? Prisma.DbNull,
      halfmoveClock: state.halfmoveClock,
      positionHistory: state.positionHistory,
      drawOfferedBy: state.drawOfferedBy?.value ?? null,
      winner: state.winner?.value ?? null,
      drawReason: state.drawReason,
      lastMove: state.lastMove?.toJSON() ?? Prisma.DbNull,
    };
  }

  private toPiece({ type, color, status }: StoredPiece): Piece {
    const piece = createPiece(type, new Color(color.value));

    piece.setStatus(status);

    return piece;
  }
}
