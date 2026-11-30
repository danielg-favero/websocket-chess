import { BaseError } from "./base-error";
import { ErrorCodes } from "./codes";

export class ForbiddenError extends BaseError {
  constructor(message: string) {
    super(message, ErrorCodes.FORBIDDEN);
  }
}
