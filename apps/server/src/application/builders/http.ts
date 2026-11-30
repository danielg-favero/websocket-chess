import { Logger } from "@websocket-chess/shared";

import { Express } from "express";
import http from "http";

export class HttpServerBuilder {
  private readonly logger = new Logger(HttpServerBuilder.name);
  private httpServer: http.Server;
  private port!: number;

  constructor(expressApp: Express) {
    this.httpServer = http.createServer(expressApp);
  }

  public withPort(port: number) {
    this.port = port;
    return this;
  }

  public onListening(callback: () => void) {
    if (!this.port) {
      this.logger.error("HTTP Server Port is not defined");
      throw new Error("HTTP Server Port is not defined");
    }

    this.httpServer.listen(this.port, callback);
    return this;
  }

  public build() {
    this.logger.log("HTTP Server built successfully");
    return this.httpServer;
  }
}
