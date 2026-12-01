import { CLIENT_EVENTS, createMessage } from "@websocket-chess/shared";

import type { ISocketClient } from "@infra/socket/types";

import type {
  IDeclineDrawService,
  DeclineDrawPayload,
} from "./decline-draw-service.types";

export class DeclineDrawService implements IDeclineDrawService {
  constructor(private socketClient: ISocketClient) {}

  async execute(payload: DeclineDrawPayload): Promise<void> {
    this.socketClient.send(createMessage(CLIENT_EVENTS.DECLINE_DRAW, payload));
  }
}
