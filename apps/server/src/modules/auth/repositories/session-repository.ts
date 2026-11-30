import { PrismaClient } from "../../../generated/prisma/client";

import { CreateSessionData, ISessionRepository } from "./session-repository.types";
import { Session } from "../domain/entities/session.entity";

export class SessionRepository implements ISessionRepository {
  constructor(private prisma: PrismaClient) {}

  async create({ userId, expiresAt }: CreateSessionData): Promise<Session> {
    const session = await this.prisma.session.create({
      data: { userId, expiresAt },
    });

    return new Session(session.id, session.userId, session.expiresAt);
  }

  async find(id: string): Promise<Session | null> {
    const session = await this.prisma.session.findUnique({ where: { id } });

    if (!session) {
      return null;
    }

    return new Session(session.id, session.userId, session.expiresAt);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { id } });
  }
}
