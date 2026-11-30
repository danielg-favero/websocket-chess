import { Logger } from "@websocket-chess/shared";
import { Request } from "express";

import { authenticateUseCase, sessionCookie } from "container";

import { BaseError } from "@shared/errors/base-error";

import { SocketMiddleware } from "@transport/websocket/types";

const logger = new Logger("authenticateSocket");

export const authenticateSocket: SocketMiddleware = async (socket, next) => {
  try {
    const token = sessionCookie.get(socket.request as Request);

    socket.data.user = await authenticateUseCase.execute({ token });
    socket.data.token = token;

    next();
  } catch (error) {
    if (!(error instanceof BaseError)) {
      logger.error(String(error));
    }

    next(new Error("Unauthorized"));
  }
};
