import { CLIENT_EVENTS, createMessage } from "@websocket-chess/shared";

import type { ISocketClient } from "@infra/socket/types";

import type {
  ILeaveGameService,
  LeaveGamePayload,
} from "./leave-game-service.types";

export class LeaveGameService implements ILeaveGameService {
  constructor(private socketClient: ISocketClient) {}

  async execute(payload: LeaveGamePayload): Promise<void> {
    this.socketClient.send(createMessage(CLIENT_EVENTS.LEAVE_ROOM, payload));
  }
}
