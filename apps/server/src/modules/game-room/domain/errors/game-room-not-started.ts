import { ValidationError } from "@shared/errors/validation-error";

export class GameRoomNotStartedError extends ValidationError {
  constructor() {
    super("Game room not started");
  }
}
