import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { gameRoomPayloadSchema } from "./game-payloads.schema";

export const acceptDrawSchema = z.object({
  type: z.literal(CLIENT_EVENTS.ACCEPT_DRAW),
  payload: gameRoomPayloadSchema,
});

export type AcceptDrawMessage = z.infer<typeof acceptDrawSchema>;
