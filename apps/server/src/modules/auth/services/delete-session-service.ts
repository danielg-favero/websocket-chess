import { IDeleteSessionService } from "./delete-session-service.types";

import { ISessionRepository } from "../repositories/session-repository.types";
import { IDeleteSessionDTO } from "../dtos/delete-session.dto";

export class DeleteSessionService implements IDeleteSessionService {
  constructor(private sessionRepository: ISessionRepository) {}

  public async execute({ id }: IDeleteSessionDTO) {
    await this.sessionRepository.delete(id);
  }
}
