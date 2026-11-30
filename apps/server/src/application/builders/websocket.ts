import { Server, ServerOptions } from "socket.io";
import { Logger } from "@websocket-chess/shared";
import http from "http";

import { RequestHandler } from "express";

import { SocketMessageCallback, SocketMiddleware } from "@transport/websocket/types";

export class WebsocketServerBuilder {
  private readonly logger = new Logger(WebsocketServerBuilder.name);
  private io: Server;
  private httpServer!: http.Server;
  private config!: Partial<ServerOptions>;
  private listeners: Array<{ event: string; callback: SocketMessageCallback }> =
    [];
  private handshakeMiddlewares: RequestHandler[] = [];

  constructor(io: Server) {
    this.io = io;
    this.listeners = [];
  }

  public withHttpServer(httpServer: http.Server) {
    this.httpServer = httpServer;
    return this;
  }

  public withConfig(options: Partial<ServerOptions>) {
    this.config = options;
    return this;
  }

  public withHandshakeMiddleware(middleware: RequestHandler) {
    this.handshakeMiddlewares.push(middleware);
    return this;
  }

  public withMiddleware(middleware: SocketMiddleware) {
    this.io.use(middleware);
    return this;
  }

  public withListener(event: string, callback: (...args: any[]) => void) {
    this.listeners.push({ event, callback });
    return this;
  }

  public withConnection() {
    if (!this.listeners.length) {
      this.logger.error("No listeners were implemented");
      throw new Error("No listeners were implemented");
    }

    this.io.on("connection", (socket) => {
      this.logger.log(`Client connected: ${socket.id}`);
      this.listeners.forEach((listener) => {
        socket.on(listener.event, (data) => {
          listener.callback(socket, data);
        });
      });
    });
    return this;
  }

  public build() {
    if (!this.httpServer) {
      this.logger.error("HTTP Server was not implemented");
      throw new Error("HTTP Server was not implemented");
    }

    if (!this.config) {
      this.logger.error("Socket Config was not implemented");
      throw new Error("Socket Config was not implemented");
    }

    this.io.attach(this.httpServer, this.config);
    this.handshakeMiddlewares.forEach((middleware) => {
      this.io.engine.use(middleware);
    });
    this.logger.log("Websocket Server built successfully");
    return this.io;
  }
}
