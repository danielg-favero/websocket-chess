import { CLIENT_EVENTS, createMessage } from "@websocket-chess/shared";

import type { ISocketClient } from "@infra/socket/types";

import type {
  IAcceptDrawService,
  AcceptDrawPayload,
} from "./accept-draw-service.types";

export class AcceptDrawService implements IAcceptDrawService {
  constructor(private socketClient: ISocketClient) {}

  async execute(payload: AcceptDrawPayload): Promise<void> {
    this.socketClient.send(createMessage(CLIENT_EVENTS.ACCEPT_DRAW, payload));
  }
}
