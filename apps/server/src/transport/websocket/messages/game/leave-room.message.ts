import { Logger } from "@websocket-chess/shared";

import { leaveGameUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { LeaveRoomMessage } from "./leave-room.schema";

const logger = new Logger(leaveRoomMessage.name);

export async function leaveRoomMessage(
  socketClient: ISocketClient,
  message: LeaveRoomMessage,
) {
  logger.log("WS LEAVE ROOM");

  await leaveGameUseCase.execute({
    ...message.payload,
    userId: socketClient.user.id,
    socketClient,
  });
}
