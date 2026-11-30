import { json } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import socketIo from "socket.io";

import { Logger } from "@websocket-chess/shared";

import { env } from "@config/env";

import { ExpressAppBuilder } from "@application/builders/express";
import { HttpServerBuilder } from "@application/builders/http";
import { WebsocketServerBuilder } from "@application/builders/websocket";

import { authRoutes } from "@transport/http/routes/auth";
import { gameRoutes } from "@transport/http/routes/game";
import { verifyOrigin } from "@transport/http/middlewares/verify-origin";
import { errorMiddleware } from "@transport/http/middlewares/error-middleware";
import { handleSocketMessage } from "@transport/websocket/handlers/messages.handler";
import { authenticateSocket } from "@transport/websocket/middlewares/authenticate-socket";
import { verifySocketOrigin } from "@transport/websocket/middlewares/verify-socket-origin";
import { SocketClient } from "@transport/websocket/client";

const logger = new Logger("Server");

const expressApp = new ExpressAppBuilder()
  .withMiddleware(json())
  .withMiddleware(cors({ origin: env.WEB_ORIGIN, credentials: true }))
  .withMiddleware(verifyOrigin)
  .withMiddleware(cookieParser())
  .withMiddleware(authRoutes)
  .withMiddleware(gameRoutes)
  .withErrorMiddleware(errorMiddleware)
  .build();

const httpServer = new HttpServerBuilder(expressApp)
  .withPort(env.PORT)
  .onListening(() => {
    logger.log(`Server running on port ${env.PORT}`);
  })
  .build();

new WebsocketServerBuilder(new socketIo.Server())
  .withHttpServer(httpServer)
  .withConfig({
    path: "/sockets",
    allowRequest: verifySocketOrigin,
    cors: {
      origin: env.WEB_ORIGIN,
      methods: ["GET", "POST"],
      credentials: true,
    },
  })
  .withHandshakeMiddleware(cookieParser())
  .withMiddleware(authenticateSocket)
  .withListener("message", (socket, data) => {
    const socketClient = new SocketClient(socket);
    handleSocketMessage(socketClient, data);
  })
  .withConnection()
  .build();
