import { z } from "zod";

const coordinatesSchema = z.object({
  x: z.int(),
  y: z.int(),
});

export const gameRoomPayloadSchema = z.object({
  gameRoomId: z.uuid(),
});

export const playerPayloadSchema = gameRoomPayloadSchema.extend({
  playerId: z.string().min(1),
});

export const pieceActionPayloadSchema = playerPayloadSchema.extend({
  from: coordinatesSchema,
  to: coordinatesSchema,
});
