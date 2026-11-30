import { User } from "../domain/entities/user.entity";

export type CreateUserData = Pick<User, "nickname" | "password">;

export interface IUserRepository {
  create(data: CreateUserData): Promise<User>;
  find(id: string): Promise<User | null>;
  findByNickname(nickname: string): Promise<User | null>;
}
