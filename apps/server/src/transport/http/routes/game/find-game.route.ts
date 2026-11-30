import { Logger } from "@websocket-chess/shared";
import { Router } from "express";

import { findGameUseCase } from "container";

import { validate } from "@transport/http/middlewares/validate";

import { findGameSchema, FindGameInput } from "./find-game.schema";

const logger = new Logger("findGameRoute");

export const findGameRoute = Router();

findGameRoute.get(
  "/:gameRoomId",
  validate(findGameSchema),
  async (_req, res) => {
    logger.log("HTTP GET /game/:gameRoomId");

    const { params } = res.locals.input as FindGameInput;

    const gameRoom = await findGameUseCase.execute(params);

    res.status(201).json(gameRoom);
  },
);
