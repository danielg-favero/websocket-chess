import { Session } from "../domain/entities/session.entity";
import { User } from "../domain/entities/user.entity";

export type CreateUserData = Pick<User, "nickname" | "password">;

export interface IUserRepository {
  create(data: CreateUserData): Promise<User>;
  find(id: string): Promise<User | null>;
  findByNickname(nickname: string): Promise<User | null>;
}

export type CreateSessionData = Pick<Session, "userId" | "expiresAt">;

export interface ISessionRepository {
  create(data: CreateSessionData): Promise<Session>;
  find(id: string): Promise<Session | null>;
  delete(id: string): Promise<void>;
}
