import { z } from "zod";

export const createSessionSchema = z.object({
  userId: z.uuid(),
});

export type ICreateSessionDTO = z.infer<typeof createSessionSchema>;
