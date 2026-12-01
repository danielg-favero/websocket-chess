import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { gameRoomPayloadSchema } from "./game-payloads.schema";

export const resignGameSchema = z.object({
  type: z.literal(CLIENT_EVENTS.RESIGN),
  payload: gameRoomPayloadSchema,
});

export type ResignGameMessage = z.infer<typeof resignGameSchema>;
