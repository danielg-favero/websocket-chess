import { z } from "zod";

import { gameRoomParamsSchema } from "./game-room-params.schema";

export const joinGameSchema = z.object({
  params: gameRoomParamsSchema,
});

export type JoinGameInput = z.infer<typeof joinGameSchema>;
