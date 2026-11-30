import { ICreateSessionService } from "./create-session-service.types";

import { ISessionRepository } from "../repositories/session-repository.types";
import { ICreateSessionDTO } from "../dtos/create-session.dto";

const SESSION_DURATION_IN_MS = 7 * 24 * 60 * 60 * 1000;

export class CreateSessionService implements ICreateSessionService {
  constructor(private sessionRepository: ISessionRepository) {}

  public async execute({ userId }: ICreateSessionDTO) {
    const session = await this.sessionRepository.create({
      userId,
      expiresAt: new Date(Date.now() + SESSION_DURATION_IN_MS),
    });

    return session;
  }
}
