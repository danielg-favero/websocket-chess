import { z } from "zod";

export const createGameRoomSchema = z.object({
  gameId: z.uuid(),
});

export type ICreateGameRoomDTO = z.infer<typeof createGameRoomSchema>;
