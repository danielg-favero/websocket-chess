import { io, type Socket } from "socket.io-client";

import type {
  TClientEvents,
  TServerEvents,
  GenericEventTransaction,
} from "@websocket-chess/shared";

import type { ISocketClient } from "./types";

import { SocketError } from "@domain/errors/socket/socket-error";
import { ConnectionError } from "@domain/errors/socket/connection-error";

type SocketListener = Parameters<Socket["on"]>[1];

export class SocketClient implements ISocketClient {
  private client: Socket;
  private listeners = new Map<unknown, SocketListener>();
  public clientId: string | null;

  constructor(
    url: string = import.meta.env.VITE_HTTP_WS_URL,
    path: string = "/sockets",
  ) {
    this.client = io(url, {
      autoConnect: false,
      reconnectionAttempts: 1,
      path,
      withCredentials: true,
    });
    this.clientId = null;
  }

  getInstance(): ISocketClient {
    return this;
  }

  connect(): void {
    this.client.connect();
  }

  disconnect(): void {
    this.client.disconnect();
  }

  isConnected(): boolean {
    return this.client.connected;
  }

  send<T extends TClientEvents>(message: GenericEventTransaction<T>): void {
    this.client.emit("message", JSON.stringify(message));
  }

  on(
    event: string,
    handler: (data: GenericEventTransaction<TServerEvents>) => void,
  ): void {
    this.addListener(event, handler, (data: string) => {
      handler(JSON.parse(data));
    });
  }

  off(
    event: string,
    handler: (data: GenericEventTransaction<TServerEvents>) => void,
  ): void {
    this.removeListener(event, handler);
  }

  onConnect(handler: VoidFunction): void {
    this.addListener("connect", handler, () => {
      this.clientId = this.client.id!;
      handler();
    });
  }

  onConnectError(handler: (error: SocketError) => void): void {
    this.addListener("connect_error", handler, () => {
      handler(new ConnectionError());
    });
  }

  onDisconnect(handler: VoidFunction): void {
    this.addListener("disconnect", handler, () => {
      this.clientId = null;
      handler();
    });
  }

  offConnect(handler: VoidFunction): void {
    this.removeListener("connect", handler);
  }

  offDisconnect(handler: VoidFunction): void {
    this.removeListener("disconnect", handler);
  }

  offConnectError(handler: (error: Error) => void): void {
    this.removeListener("connect_error", handler);
  }

  private addListener(
    event: string,
    handler: unknown,
    listener: SocketListener,
  ): void {
    this.listeners.set(handler, listener);
    this.client.on(event, listener);
  }

  private removeListener(event: string, handler: unknown): void {
    const listener = this.listeners.get(handler);

    if (!listener) return;

    this.client.off(event, listener);
    this.listeners.delete(handler);
  }
}

export const socketClient = new SocketClient();
