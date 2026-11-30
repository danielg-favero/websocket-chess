import { ForbiddenError } from "@shared/errors/forbidden-error";

export class PlayerNotInGameRoomError extends ForbiddenError {
  constructor() {
    super("User is not a player of this gameroom");
  }
}
