import type { User } from "@domain/models/user.model";

export type CreateUserPayload = {
  nickname: string;
  password: string;
};

export interface ICreateUserService {
  execute: (payload: CreateUserPayload) => Promise<User>;
}
