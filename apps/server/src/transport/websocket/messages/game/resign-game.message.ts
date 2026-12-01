import { Logger } from "@websocket-chess/shared";

import { resignGameUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { ResignGameMessage } from "./resign-game.schema";

const logger = new Logger(resignGameMessage.name);

export async function resignGameMessage(
  socketClient: ISocketClient,
  message: ResignGameMessage,
) {
  logger.log("WS RESIGN");

  await resignGameUseCase.execute({
    ...message.payload,
    userId: socketClient.user.id,
    socketClient,
  });
}
