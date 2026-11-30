import { z } from "zod";

export const validateSessionSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
});

export type IValidateSessionDTO = z.infer<typeof validateSessionSchema>;
