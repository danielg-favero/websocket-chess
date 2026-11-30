import { v4 as uuidv4 } from "uuid";

import { BaseInMemoryRepository } from "@shared/fakes/base-in-memory-repository";

import { CreateUserData, IUserRepository } from "./user-repository.types";
import { User } from "../domain/entities/user.entity";

export class InMemoryUserRepository
  extends BaseInMemoryRepository<User>
  implements IUserRepository
{
  async create({ nickname, password }: CreateUserData): Promise<User> {
    return super.create(new User(uuidv4(), nickname, password));
  }

  async findByNickname(nickname: string): Promise<User | null> {
    const users = [...this.items.values()];

    return users.find((user) => user.nickname === nickname) ?? null;
  }
}
