import { ERROR_MESSAGES } from "@websocket-chess/shared";
import { z } from "zod";

import { gameMessageSchemas } from "./game";

export const messageSchema = z.discriminatedUnion(
  "type",
  [...gameMessageSchemas],
  {
    error: (issue) =>
      issue.code === "invalid_union"
        ? ERROR_MESSAGES.UNKNOWN_MESSAGE
        : ERROR_MESSAGES.INVALID_PAYLOAD_DATA,
  },
);

export type SocketMessage = z.infer<typeof messageSchema>;
