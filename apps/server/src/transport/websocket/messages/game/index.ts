import { CLIENT_EVENTS } from "@websocket-chess/shared";
import { z } from "zod";

import { ISocketClient } from "@transport/websocket/types";

import { capturePieceMessage } from "./capture-piece.message";
import { capturePieceSchema } from "./capture-piece.schema";
import { joinRoomMessage } from "./join-room.message";
import { joinRoomSchema } from "./join-room.schema";
import { leaveRoomMessage } from "./leave-room.message";
import { leaveRoomSchema } from "./leave-room.schema";
import { movePieceMessage } from "./move-piece.message";
import { movePieceSchema } from "./move-piece.schema";
import { startGameMessage } from "./start-game.message";
import { startGameSchema } from "./start-game.schema";

export const gameMessageSchemas = [
  joinRoomSchema,
  leaveRoomSchema,
  startGameSchema,
  movePieceSchema,
  capturePieceSchema,
] as const;

type GameMessage = z.infer<(typeof gameMessageSchemas)[number]>;

export async function handleGameMessage(
  socketClient: ISocketClient,
  message: GameMessage,
) {
  switch (message.type) {
    case CLIENT_EVENTS.JOIN_ROOM:
      return joinRoomMessage(socketClient, message);
    case CLIENT_EVENTS.LEAVE_ROOM:
      return leaveRoomMessage(socketClient, message);
    case CLIENT_EVENTS.START_GAME:
      return startGameMessage(socketClient, message);
    case CLIENT_EVENTS.MOVE:
      return movePieceMessage(socketClient, message);
    case CLIENT_EVENTS.CAPTURE:
      return capturePieceMessage(socketClient, message);
  }
}
