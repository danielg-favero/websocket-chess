import { ERROR_MESSAGES } from "@websocket-chess/shared";
import { z } from "zod";

import { authenticateUseCase } from "container";

import { InvalidSessionError } from "@modules/auth/domain/errors/invalid-session";
import { InvalidSocketMessageError } from "@shared/errors/invalid-socket-message";

import { SocketClient } from "../client";
import { handleGameMessage } from "../messages/game";
import { messageSchema, SocketMessage } from "../messages/message.schema";
import { handleSocketError } from "./error.handler";

function parseJson(rawMessage: string): unknown {
  try {
    return JSON.parse(rawMessage);
  } catch {
    throw new InvalidSocketMessageError(ERROR_MESSAGES.INVALID_PAYLOAD_DATA);
  }
}

function parseMessage(rawMessage: string): SocketMessage {
  const result = messageSchema.safeParse(parseJson(rawMessage));

  if (!result.success) {
    throw new InvalidSocketMessageError(z.prettifyError(result.error));
  }

  return result.data;
}

export async function handleSocketMessage(
  socket: SocketClient,
  rawMessage: string,
) {
  try {
    await authenticateUseCase.execute({ token: socket.token });

    const message = parseMessage(rawMessage);

    await handleGameMessage(socket, message);
  } catch (error) {
    handleSocketError(socket, error);

    if (error instanceof InvalidSessionError) {
      socket.disconnect();
    }
  }
}
