import { Logger } from "@websocket-chess/shared";
import { Router } from "express";

import { loginUseCase, sessionCookie } from "container";

import { validate } from "@transport/http/middlewares/validate";

import { loginSchema, LoginInput } from "./login.schema";

const logger = new Logger("loginRoute");

export const loginRoute = Router();

loginRoute.post("/login", validate(loginSchema), async (_req, res) => {
  logger.log("HTTP POST /auth/login");

  const { body } = res.locals.input as LoginInput;

  const { user, token, expiresAt } = await loginUseCase.execute(body);

  sessionCookie.set(res, token, expiresAt);

  res.status(200).json(user);
});
