import { Router } from "express";

import { authenticate } from "@transport/http/middlewares/authenticate";

import { createGameRoute } from "./create-game.route";
import { findGameRoute } from "./find-game.route";
import { findPlayersRoute } from "./find-players.route";
import { joinGameRoute } from "./join-game.route";
import { listGamesRoute } from "./list-games.route";

export const gameRoutes = Router();

gameRoutes.use(
  "/game",
  authenticate,
  listGamesRoute,
  createGameRoute,
  findGameRoute,
  findPlayersRoute,
  joinGameRoute,
);
