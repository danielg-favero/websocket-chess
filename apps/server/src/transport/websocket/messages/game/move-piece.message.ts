import { logger } from "@websocket-chess/shared";

import { movePieceUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { MovePieceMessage } from "./move-piece.schema";

export async function movePieceMessage(
  socketClient: ISocketClient,
  message: MovePieceMessage,
) {
  logger.log("WS MOVE PIECE");

  await movePieceUseCase.execute({ ...message.payload, socketClient });
}
