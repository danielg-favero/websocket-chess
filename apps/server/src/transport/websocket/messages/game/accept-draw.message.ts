import { Logger } from "@websocket-chess/shared";

import { acceptDrawUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { AcceptDrawMessage } from "./accept-draw.schema";

const logger = new Logger(acceptDrawMessage.name);

export async function acceptDrawMessage(
  socketClient: ISocketClient,
  message: AcceptDrawMessage,
) {
  logger.log("WS ACCEPT DRAW");

  await acceptDrawUseCase.execute({
    ...message.payload,
    userId: socketClient.user.id,
    socketClient,
  });
}
