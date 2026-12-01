import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { gameRoomPayloadSchema } from "./game-payloads.schema";

export const offerDrawSchema = z.object({
  type: z.literal(CLIENT_EVENTS.OFFER_DRAW),
  payload: gameRoomPayloadSchema,
});

export type OfferDrawMessage = z.infer<typeof offerDrawSchema>;
