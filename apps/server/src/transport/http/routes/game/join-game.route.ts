import { Logger } from "@websocket-chess/shared";
import { Router } from "express";

import { joinGameUseCase } from "container";

import { validate } from "@transport/http/middlewares/validate";

import { joinGameSchema, JoinGameInput } from "./join-game.schema";

const logger = new Logger("joinGameRoute");

export const joinGameRoute = Router();

joinGameRoute.patch(
  "/:gameRoomId/join",
  validate(joinGameSchema),
  async (_req, res) => {
    logger.log("HTTP PATCH /game/:gameRoomId/join");

    const { params, body } = res.locals.input as JoinGameInput;

    const gameRoom = await joinGameUseCase.execute({ ...params, ...body });

    res.status(201).json(gameRoom);
  },
);
