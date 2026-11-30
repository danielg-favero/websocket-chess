import { z } from "zod";

export const joinGameSchema = z.object({
  gameRoomId: z
    .string()
    .trim()
    .min(1, "Informe o código da partida")
    .pipe(z.uuid("Código da partida inválido")),
});

export type JoinGameSchema = z.infer<typeof joinGameSchema>;
