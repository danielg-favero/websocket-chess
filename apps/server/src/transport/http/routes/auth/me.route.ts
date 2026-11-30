import { Logger } from "@websocket-chess/shared";
import { Router } from "express";

import { authenticate } from "@transport/http/middlewares/authenticate";

const logger = new Logger("meRoute");

export const meRoute = Router();

meRoute.get("/me", authenticate, (_req, res) => {
  logger.log("HTTP GET /auth/me");

  res.status(200).json(res.locals.user);
});
