import { ValidationError } from "@shared/errors/validation-error";

export class DrawNotOfferedError extends ValidationError {
  constructor() {
    super("Opponent did not offer a draw");
  }
}
