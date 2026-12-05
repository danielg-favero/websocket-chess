import { z } from "zod";

const pieceSchema = z.object({
  color: z.object({ value: z.enum(["WHITE", "BLACK"]) }),
  type: z.enum(["KING", "QUEEN", "ROOK", "BISHOP", "KNIGHT", "PAWN"]),
  status: z.enum(["ACTIVE", "CAPTURED", "PROMOTED"]),
});

export const boardSchema = z.object({
  grid: z.array(z.array(pieceSchema.nullable())),
});

export const capturedPiecesSchema = z.object({
  WHITE: z.array(pieceSchema),
  BLACK: z.array(pieceSchema),
});

const castlingSidesSchema = z.object({
  kingSide: z.boolean(),
  queenSide: z.boolean(),
});

export const castlingRightsSchema = z.object({
  WHITE: castlingSidesSchema,
  BLACK: castlingSidesSchema,
});

export const enPassantTargetSchema = z
  .object({ x: z.int(), y: z.int() })
  .nullable();

const positionSchema = z.object({ x: z.int(), y: z.int() });

export const lastMoveSchema = z
  .object({
    from: positionSchema,
    to: positionSchema,
    type: z.enum(["MOVE", "CAPTURE", "CASTLE", "PROMOTION"]),
  })
  .nullable();

export type StoredPiece = z.infer<typeof pieceSchema>;
