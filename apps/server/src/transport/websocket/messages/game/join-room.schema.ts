import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { gameRoomPayloadSchema } from "./game-payloads.schema";

export const joinRoomSchema = z.object({
  type: z.literal(CLIENT_EVENTS.JOIN_ROOM),
  payload: gameRoomPayloadSchema,
});

export type JoinRoomMessage = z.infer<typeof joinRoomSchema>;
