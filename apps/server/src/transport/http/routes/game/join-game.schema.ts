import { z } from "zod";

import { gameRoomParamsSchema } from "./game-room-params.schema";

export const joinGameSchema = z.object({
  params: gameRoomParamsSchema,
  body: z.object({
    playerNickname: z.string().trim().min(1).max(30),
    playerId: z.string().min(1),
  }),
});

export type JoinGameInput = z.infer<typeof joinGameSchema>;
