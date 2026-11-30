import { HTTPMethod, type IHTTPClient } from "@infra/http/types";

import type { IGetCurrentUserService } from "./get-current-user-service.types";

import type { User } from "@domain/models/user.model";

export class GetCurrentUserService implements IGetCurrentUserService {
  constructor(private httpClient: IHTTPClient) {}

  async execute(): Promise<User> {
    const response = await this.httpClient.sendRequest<User>({
      endpoint: "/auth/me",
      method: HTTPMethod.GET,
    });

    return response.data;
  }
}
