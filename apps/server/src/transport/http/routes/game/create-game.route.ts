import { logger } from "@websocket-chess/shared";
import { Router } from "express";

import { createGameUseCase } from "container";

export const createGameRoute = Router();

createGameRoute.post("/", async (_req, res) => {
  logger.log("HTTP POST /game");

  const gameRoom = await createGameUseCase.execute();

  res.status(201).json(gameRoom);
});
