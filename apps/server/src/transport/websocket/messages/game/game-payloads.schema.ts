import { z } from "zod";

const coordinatesSchema = z.object({
  x: z.int(),
  y: z.int(),
});

export const gameRoomPayloadSchema = z.object({
  gameRoomId: z.uuid(),
});

export const pieceActionPayloadSchema = gameRoomPayloadSchema.extend({
  from: coordinatesSchema,
  to: coordinatesSchema,
});
