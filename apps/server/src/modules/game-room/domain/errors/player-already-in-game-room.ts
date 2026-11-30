import { ValidationError } from "@shared/errors/validation-error";

export class PlayerAlreadyInGameRoomError extends ValidationError {
  constructor() {
    super("User is already a player of this gameroom");
  }
}
