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

    const { params } = res.locals.input as JoinGameInput;

    const gameRoom = await joinGameUseCase.execute({
      ...params,
      user: res.locals.user,
    });

    res.status(201).json(gameRoom);
  },
);
