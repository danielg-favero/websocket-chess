import { ValidationError } from "@shared/errors/validation-error";

export class GameNotStartedError extends ValidationError {
  constructor() {
    super("Game not started");
  }
}
