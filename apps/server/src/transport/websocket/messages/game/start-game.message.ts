import { logger } from "@websocket-chess/shared";

import { startGameUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { StartGameMessage } from "./start-game.schema";

export async function startGameMessage(
  socketClient: ISocketClient,
  message: StartGameMessage,
) {
  logger.log("WS START GAME");

  await startGameUseCase.execute({ ...message.payload, socketClient });
}
