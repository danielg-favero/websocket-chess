import { Logger } from "@websocket-chess/shared";

import { declineDrawUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { DeclineDrawMessage } from "./decline-draw.schema";

const logger = new Logger(declineDrawMessage.name);

export async function declineDrawMessage(
  socketClient: ISocketClient,
  message: DeclineDrawMessage,
) {
  logger.log("WS DECLINE DRAW");

  await declineDrawUseCase.execute({
    ...message.payload,
    userId: socketClient.user.id,
    socketClient,
  });
}
