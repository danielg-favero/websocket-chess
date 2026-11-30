import { BaseError } from "@shared/errors/base-error";
import { ErrorCodes } from "@shared/errors/codes";

export class InvalidCredentialsError extends BaseError {
  constructor() {
    super("Invalid nickname or password", ErrorCodes.UNAUTHORIZED);
  }
}
