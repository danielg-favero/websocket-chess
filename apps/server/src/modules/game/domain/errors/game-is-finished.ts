import { ValidationError } from "@shared/errors/validation-error";

export class GameIsFinishedError extends ValidationError {
  constructor() {
    super("Game is finished");
  }
}
