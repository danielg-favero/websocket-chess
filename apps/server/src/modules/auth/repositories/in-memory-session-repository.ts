import { v4 as uuidv4 } from "uuid";

import { BaseInMemoryRepository } from "@shared/fakes/base-in-memory-repository";

import { CreateSessionData, ISessionRepository } from "./session-repository.types";
import { Session } from "../domain/entities/session.entity";

export class InMemorySessionRepository
  extends BaseInMemoryRepository<Session>
  implements ISessionRepository
{
  async create({ userId, expiresAt }: CreateSessionData): Promise<Session> {
    return super.create(new Session(uuidv4(), userId, expiresAt));
  }
}
