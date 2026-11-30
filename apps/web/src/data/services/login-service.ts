import { HTTPMethod, type IHTTPClient } from "@infra/http/types";

import type { ILoginService, LoginPayload } from "./login-service.types";

import type { User } from "@domain/models/user.model";

export class LoginService implements ILoginService {
  constructor(private httpClient: IHTTPClient) {}

  async execute(payload: LoginPayload): Promise<User> {
    const { nickname, password } = payload;

    const response = await this.httpClient.sendRequest<User>({
      endpoint: "/auth/login",
      method: HTTPMethod.POST,
      body: {
        nickname,
        password,
      },
    });

    return response.data;
  }
}
