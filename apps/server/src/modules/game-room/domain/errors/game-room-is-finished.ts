import { ValidationError } from "@shared/errors/validation-error";

export class GameRoomIsFinishedError extends ValidationError {
  constructor() {
    super("Game room is finished");
  }
}
