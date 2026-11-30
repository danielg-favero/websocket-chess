import { Socket } from "socket.io";

import { User } from "@modules/auth/domain/entities/user.entity";

import { ISocketClient, SocketMessageCallback } from "./types";

export class SocketClient implements ISocketClient {
  readonly clientId: string;
  readonly user: User;
  readonly token: string;

  constructor(private socket: Socket) {
    this.clientId = socket.id;
    this.user = socket.data.user;
    this.token = socket.data.token;
  }

  emit(data: Record<string, any>) {
    this.socket.nsp.emit("message", JSON.stringify(data));
  }

  emitToRoom(roomId: string, data: Record<string, any>) {
    this.socket.nsp.to(roomId).emit("message", JSON.stringify(data));
  }

  joinRoom(roomId: string) {
    this.socket.rooms.forEach((room) => {
      if (room !== this.socket.id && room !== roomId) {
        this.socket.leave(room);
      }
    });

    this.socket.join(roomId);
  }

  leaveRoom(roomId: string) {
    this.socket.leave(roomId);
  }

  disconnect() {
    this.socket.disconnect(true);
  }

  send(data: Record<string, any>) {
    this.socket.send(JSON.stringify(data));
  }

  sendToClient(data: Record<string, any>) {
    this.socket.nsp.to(this.clientId).emit("message", JSON.stringify(data));
  }

  receive(event: string, callback: SocketMessageCallback) {
    this.socket.on(event, callback);
  }

  get id(): string {
    return this.clientId;
  }
}
