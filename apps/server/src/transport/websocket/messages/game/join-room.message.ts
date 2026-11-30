import { Logger } from "@websocket-chess/shared";

import { joinSocketRoomUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { JoinRoomMessage } from "./join-room.schema";

const logger = new Logger(joinRoomMessage.name);

export async function joinRoomMessage(
  socketClient: ISocketClient,
  message: JoinRoomMessage,
) {
  logger.log("WS JOIN ROOM");

  await joinSocketRoomUseCase.execute({
    ...message.payload,
    userId: socketClient.user.id,
    socketClient,
  });
}
