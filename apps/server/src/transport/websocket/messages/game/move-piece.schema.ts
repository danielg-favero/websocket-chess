import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { pieceActionPayloadSchema } from "./game-payloads.schema";

export const movePieceSchema = z.object({
  type: z.literal(CLIENT_EVENTS.MOVE),
  payload: pieceActionPayloadSchema,
});

export type MovePieceMessage = z.infer<typeof movePieceSchema>;
