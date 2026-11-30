import { z } from "zod";

export const loginSchema = z.object({
  nickname: z.string(),
  password: z.string(),
});

export type ILoginDTO = z.infer<typeof loginSchema>;
