import { Socket } from "socket.io";

import { User } from "@modules/auth/domain/entities/user.entity";

export interface ISocketClient {
  emit(data: Record<string, any>): void;
  emitToRoom(roomId: string, data: Record<string, any>): void;
  joinRoom(roomId: string): void;
  leaveRoom(roomId: string): void;
  sendToClient(data: Record<string, any>): void;
  send(data: Record<string, any>): void;
  receive(event: string, callback: SocketMessageCallback): void;

  disconnect(): void;

  readonly clientId: string;
  readonly user: User;
  readonly token: string;
}

export type SocketMiddleware = (
  socket: Socket,
  next: (error?: Error) => void,
) => void;
export type SocketCallback = (socket: Socket) => void;
export type SocketMessageCallback = (socket: Socket, message: string) => void;
