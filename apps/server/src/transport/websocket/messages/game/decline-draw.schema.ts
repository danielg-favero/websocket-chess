import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { gameRoomPayloadSchema } from "./game-payloads.schema";

export const declineDrawSchema = z.object({
  type: z.literal(CLIENT_EVENTS.DECLINE_DRAW),
  payload: gameRoomPayloadSchema,
});

export type DeclineDrawMessage = z.infer<typeof declineDrawSchema>;
