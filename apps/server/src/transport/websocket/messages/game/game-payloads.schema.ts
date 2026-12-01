import { z } from "zod";

import { PROMOTION_TYPES } from "@modules/game/value-objects/promotion";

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
  promotion: z.enum(PROMOTION_TYPES).nullable().default(null),
});
