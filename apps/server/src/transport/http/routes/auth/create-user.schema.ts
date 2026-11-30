import { z } from "zod";

export const createUserSchema = z.object({
  body: z.object({
    nickname: z.string().trim().min(1).max(30),
    password: z.string(),
  }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
