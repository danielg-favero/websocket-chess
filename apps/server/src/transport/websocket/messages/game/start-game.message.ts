import { Logger } from "@websocket-chess/shared";

import { startGameUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { StartGameMessage } from "./start-game.schema";

const logger = new Logger(startGameMessage.name);

export async function startGameMessage(
  socketClient: ISocketClient,
  message: StartGameMessage,
) {
  logger.log("WS START GAME");

  await startGameUseCase.execute({
    ...message.payload,
    userId: socketClient.user.id,
    socketClient,
  });
}
