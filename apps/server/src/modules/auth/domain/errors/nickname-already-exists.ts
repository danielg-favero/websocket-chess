import { BaseError } from "@shared/errors/base-error";
import { ErrorCodes } from "@shared/errors/codes";

export class NicknameAlreadyExistsError extends BaseError {
  constructor(nickname: string) {
    super(`Nickname ${nickname} already exists`, ErrorCodes.CONFLICT);
  }
}
