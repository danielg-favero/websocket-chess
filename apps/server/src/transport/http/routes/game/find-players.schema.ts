import { z } from "zod";

import { gameRoomParamsSchema } from "./game-room-params.schema";

export const findPlayersSchema = z.object({
  params: gameRoomParamsSchema,
});

export type FindPlayersInput = z.infer<typeof findPlayersSchema>;
