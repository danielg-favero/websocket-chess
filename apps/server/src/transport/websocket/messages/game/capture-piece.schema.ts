import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { pieceActionPayloadSchema } from "./game-payloads.schema";

export const capturePieceSchema = z.object({
  type: z.literal(CLIENT_EVENTS.CAPTURE),
  payload: pieceActionPayloadSchema,
});

export type CapturePieceMessage = z.infer<typeof capturePieceSchema>;
