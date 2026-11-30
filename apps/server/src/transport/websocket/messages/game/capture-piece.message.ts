import { Logger } from "@websocket-chess/shared";

import { capturePieceUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { CapturePieceMessage } from "./capture-piece.schema";

const logger = new Logger(capturePieceMessage.name);

export async function capturePieceMessage(
  socketClient: ISocketClient,
  message: CapturePieceMessage,
) {
  logger.log("WS CAPTURE PIECE");

  await capturePieceUseCase.execute({
    ...message.payload,
    userId: socketClient.user.id,
    socketClient,
  });
}
