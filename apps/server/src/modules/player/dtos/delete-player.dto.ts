import { z } from "zod";

export const deletePlayerSchema = z.object({
  id: z.uuid(),
});

export type IDeletePlayerDTO = z.infer<typeof deletePlayerSchema>;
