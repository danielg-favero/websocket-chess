import { Logger } from "@websocket-chess/shared";
import { Router } from "express";

import { createUserUseCase } from "container";

import { validate } from "@transport/http/middlewares/validate";

import { createUserSchema, CreateUserInput } from "./create-user.schema";

const logger = new Logger("createUserRoute");

export const createUserRoute = Router();

createUserRoute.post("/register", validate(createUserSchema), async (_req, res) => {
  logger.log("HTTP POST /auth/register");

  const { body } = res.locals.input as CreateUserInput;

  const user = await createUserUseCase.execute(body);

  res.status(201).json(user);
});
