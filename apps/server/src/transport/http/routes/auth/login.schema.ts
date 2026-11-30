import { z } from "zod";

export const loginSchema = z.object({
  body: z.object({
    nickname: z.string().trim().min(1).max(30),
    password: z.string().min(1).max(128),
  }),
});

export type LoginInput = z.infer<typeof loginSchema>;
