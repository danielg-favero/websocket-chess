import { PrismaClient } from "../../../generated/prisma/client";

import { CreateUserData, IUserRepository } from "./user-repository.types";
import { User } from "../domain/entities/user.entity";
import { Password } from "../domain/objects/password.object";

export class UserRepository implements IUserRepository {
  constructor(private prisma: PrismaClient) {}

  async create({ nickname, password }: CreateUserData): Promise<User> {
    const user = await this.prisma.user.create({
      data: { nickname, password: password.hash },
    });

    return new User(user.id, user.nickname, new Password(user.password));
  }

  async find(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      return null;
    }

    return new User(user.id, user.nickname, new Password(user.password));
  }

  async findByNickname(nickname: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { nickname } });

    if (!user) {
      return null;
    }

    return new User(user.id, user.nickname, new Password(user.password));
  }
}
