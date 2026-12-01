import { Logger } from "@websocket-chess/shared";

import { offerDrawUseCase } from "container";

import { ISocketClient } from "@transport/websocket/types";

import { OfferDrawMessage } from "./offer-draw.schema";

const logger = new Logger(offerDrawMessage.name);

export async function offerDrawMessage(
  socketClient: ISocketClient,
  message: OfferDrawMessage,
) {
  logger.log("WS OFFER DRAW");

  await offerDrawUseCase.execute({
    ...message.payload,
    userId: socketClient.user.id,
    socketClient,
  });
}
