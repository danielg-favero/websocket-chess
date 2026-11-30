import { Logger } from "@websocket-chess/shared";
import { Router } from "express";

import { logoutUseCase, sessionCookie } from "container";

const logger = new Logger("logoutRoute");

export const logoutRoute = Router();

logoutRoute.post("/logout", async (req, res) => {
  logger.log("HTTP POST /auth/logout");

  await logoutUseCase.execute({ token: sessionCookie.get(req) });

  sessionCookie.clear(res);

  res.status(204).end();
});
