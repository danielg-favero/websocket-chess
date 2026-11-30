import { HTTPMethod, type IHTTPClient } from "@infra/http/types";

import type { ICreateUserService, CreateUserPayload } from "./create-user-service.types";

import type { User } from "@domain/models/user.model";

export class CreateUserService implements ICreateUserService {
  constructor(private httpClient: IHTTPClient) {}

  async execute(payload: CreateUserPayload): Promise<User> {
    const { nickname, password } = payload;

    const response = await this.httpClient.sendRequest<User>({
      endpoint: "/auth/register",
      method: HTTPMethod.POST,
      body: {
        nickname,
        password,
      },
    });

    return response.data;
  }
}
