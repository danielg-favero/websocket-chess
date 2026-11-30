import { BaseError } from "@shared/errors/base-error";
import { ErrorCodes } from "@shared/errors/codes";

export class PlayerSlotUnavailableError extends BaseError {
  constructor() {
    super("Player slot is no longer available", ErrorCodes.CONFLICT);
  }
}
