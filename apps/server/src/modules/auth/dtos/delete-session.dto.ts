import { z } from "zod";

export const deleteSessionSchema = z.object({
  id: z.uuid(),
});

export type IDeleteSessionDTO = z.infer<typeof deleteSessionSchema>;
