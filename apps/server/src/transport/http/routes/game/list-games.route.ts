import { Logger } from "@websocket-chess/shared";
import { Router } from "express";

import { listGamesUseCase } from "container";

const logger = new Logger("listGamesRoute");

export const listGamesRoute = Router();

listGamesRoute.get("/", async (_req, res) => {
  logger.log("HTTP GET /game");

  const games = await listGamesUseCase.execute();

  res.status(200).json(games);
});
