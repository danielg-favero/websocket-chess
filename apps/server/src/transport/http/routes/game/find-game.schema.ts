import { z } from "zod";

import { gameRoomParamsSchema } from "./game-room-params.schema";

export const findGameSchema = z.object({
  params: gameRoomParamsSchema,
});

export type FindGameInput = z.infer<typeof findGameSchema>;
