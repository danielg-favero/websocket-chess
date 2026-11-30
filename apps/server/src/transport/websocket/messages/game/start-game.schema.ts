import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { gameRoomPayloadSchema } from "./game-payloads.schema";

export const startGameSchema = z.object({
  type: z.literal(CLIENT_EVENTS.START_GAME),
  payload: gameRoomPayloadSchema,
});

export type StartGameMessage = z.infer<typeof startGameSchema>;
