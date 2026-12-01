import { CLIENT_EVENTS, createMessage } from "@websocket-chess/shared";

import type { ISocketClient } from "@infra/socket/types";

import type {
  IResignGameService,
  ResignGamePayload,
} from "./resign-game-service.types";

export class ResignGameService implements IResignGameService {
  constructor(private socketClient: ISocketClient) {}

  async execute(payload: ResignGamePayload): Promise<void> {
    this.socketClient.send(createMessage(CLIENT_EVENTS.RESIGN, payload));
  }
}
