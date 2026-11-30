import { IncomingMessage } from "http";

import { env } from "@config/env";

export function verifySocketOrigin(
  req: IncomingMessage,
  callback: (error: string | null, success: boolean) => void,
) {
  const { origin } = req.headers;

  callback(null, !origin || origin === env.WEB_ORIGIN);
}
