import { z } from "zod";

export const createUserSchema = z.object({
  nickname: z.string(),
  password: z.string(),
});

export type ICreateUserDTO = z.infer<typeof createUserSchema>;
