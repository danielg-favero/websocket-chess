import { z } from "zod";

export const findUserSchema = z.object({
  id: z.uuid(),
});

export type IFindUserDTO = z.infer<typeof findUserSchema>;
