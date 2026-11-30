import { Logger } from "@websocket-chess/shared";
import { Router } from "express";

import { findPlayersByGameRoomIdUseCase } from "container";

import { validate } from "@transport/http/middlewares/validate";

import { findPlayersSchema, FindPlayersInput } from "./find-players.schema";

const logger = new Logger("findPlayersRoute");

export const findPlayersRoute = Router();

findPlayersRoute.get(
  "/:gameRoomId/players",
  validate(findPlayersSchema),
  async (_req, res) => {
    logger.log("HTTP GET /game/:gameRoomId/players");

    const { params } = res.locals.input as FindPlayersInput;

    const players = await findPlayersByGameRoomIdUseCase.execute(params);

    res.status(201).json(players);
  },
);
