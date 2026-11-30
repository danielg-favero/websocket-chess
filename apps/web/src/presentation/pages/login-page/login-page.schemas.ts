import { z } from "zod";

export const loginSchema = z.object({
  nickname: z.string().trim().min(1, "Informe seu nickname"),
  password: z.string().min(1, "Informe sua senha"),
});

export type LoginSchema = z.infer<typeof loginSchema>;
