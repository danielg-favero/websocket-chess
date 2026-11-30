import { Session } from "../domain/entities/session.entity";

export type CreateSessionData = Pick<Session, "userId" | "expiresAt">;

export interface ISessionRepository {
  create(data: CreateSessionData): Promise<Session>;
  find(id: string): Promise<Session | null>;
  delete(id: string): Promise<void>;
}
