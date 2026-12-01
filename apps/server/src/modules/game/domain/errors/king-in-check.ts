import { ValidationError } from "@shared/errors/validation-error";

export class KingInCheckError extends ValidationError {
  constructor() {
    super("Move leaves the king in check");
  }
}
