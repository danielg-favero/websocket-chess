import { z } from "zod";

export const registerSchema = z
  .object({
    nickname: z
      .string()
      .trim()
      .min(1, "Informe seu nickname")
      .max(30, "O nickname deve ter no máximo 30 caracteres"),
    password: z
      .string()
      .min(8, "A senha deve ter no mínimo 8 caracteres")
      .max(128, "A senha deve ter no máximo 128 caracteres"),
    passwordConfirmation: z.string(),
  })
  .refine(
    ({ password, passwordConfirmation }) => password === passwordConfirmation,
    {
      message: "As senhas não coincidem",
      path: ["passwordConfirmation"],
    },
  );

export type RegisterSchema = z.infer<typeof registerSchema>;
