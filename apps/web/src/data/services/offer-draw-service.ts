import { CLIENT_EVENTS, createMessage } from "@websocket-chess/shared";

import type { ISocketClient } from "@infra/socket/types";

import type {
  IOfferDrawService,
  OfferDrawPayload,
} from "./offer-draw-service.types";

export class OfferDrawService implements IOfferDrawService {
  constructor(private socketClient: ISocketClient) {}

  async execute(payload: OfferDrawPayload): Promise<void> {
    this.socketClient.send(createMessage(CLIENT_EVENTS.OFFER_DRAW, payload));
  }
}
