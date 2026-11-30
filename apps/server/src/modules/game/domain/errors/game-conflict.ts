import { BaseError } from "@shared/errors/base-error";
import { ErrorCodes } from "@shared/errors/codes";

export class GameConflictError extends BaseError {
  constructor() {
    super("Game was changed by another move", ErrorCodes.CONFLICT);
  }
}
