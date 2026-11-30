import type { User } from "@domain/models/user.model";

export type LoginPayload = {
  nickname: string;
  password: string;
};

export interface ILoginService {
  execute: (payload: LoginPayload) => Promise<User>;
}
