import { ValidationError } from "@shared/errors/validation-error";

export class DrawAlreadyOfferedError extends ValidationError {
  constructor() {
    super("Draw already offered");
  }
}
