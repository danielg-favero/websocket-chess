import { z } from "zod";

export const gameRoomParamsSchema = z.object({
  gameRoomId: z.uuid(),
});
