import { User } from "@modules/auth/domain/entities/user.entity";
import { Password } from "@modules/auth/domain/objects/password.object";

export function createSocketClient(userId: string) {
  return {
    clientId: "1",
    token: "token",
    user: new User(userId, `user-${userId}`, new Password("hash")),
    emit: jest.fn(),
    emitToRoom: jest.fn(),
    joinRoom: jest.fn(),
    leaveRoom: jest.fn(),
    sendToClient: jest.fn(),
    send: jest.fn(),
    receive: jest.fn(),
    disconnect: jest.fn(),
  };
}
