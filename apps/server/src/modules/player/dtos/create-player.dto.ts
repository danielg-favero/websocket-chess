import { z } from "zod";

export const createPlayerSchema = z.object({
  userId: z.uuid(),
  gameRoomId: z.uuid(),
  nickname: z.string(),
  color: z.enum(["WHITE", "BLACK"]),
});

export type ICreatePlayerDTO = z.infer<typeof createPlayerSchema>;
