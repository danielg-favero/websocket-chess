import { ValidationError } from "@shared/errors/validation-error";

export class GameAlreadyStartedError extends ValidationError {
  constructor() {
    super("Game already started");
  }
}
