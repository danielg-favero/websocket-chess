import { BaseError } from "@shared/errors/base-error";
import { ErrorCodes } from "@shared/errors/codes";

export class InvalidSessionError extends BaseError {
  constructor() {
    super("Invalid or expired session", ErrorCodes.UNAUTHORIZED);
  }
}
