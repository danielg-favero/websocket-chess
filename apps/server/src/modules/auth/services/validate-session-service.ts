import { IValidateSessionService } from "./validate-session-service.types";

import { ISessionRepository } from "../repositories/session-repository.types";
import { InvalidSessionError } from "../domain/errors/invalid-session";
import { IValidateSessionDTO } from "../dtos/validate-session.dto";

export class ValidateSessionService implements IValidateSessionService {
  constructor(private sessionRepository: ISessionRepository) {}

  public async execute({ id, userId }: IValidateSessionDTO) {
    const session = await this.sessionRepository.find(id);

    if (!session) {
      throw new InvalidSessionError();
    }

    if (session.isExpired() || !session.belongsTo(userId)) {
      throw new InvalidSessionError();
    }

    return session;
  }
}
