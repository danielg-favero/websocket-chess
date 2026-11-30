import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { gameRoomPayloadSchema } from "./game-payloads.schema";

export const leaveRoomSchema = z.object({
  type: z.literal(CLIENT_EVENTS.LEAVE_ROOM),
  payload: gameRoomPayloadSchema,
});

export type LeaveRoomMessage = z.infer<typeof leaveRoomSchema>;
