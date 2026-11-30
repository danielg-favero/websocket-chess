import { HTTPMethod, type IHTTPClient } from "@infra/http/types";

import type { ILogoutService } from "./logout-service.types";

export class LogoutService implements ILogoutService {
  constructor(private httpClient: IHTTPClient) {}

  async execute(): Promise<void> {
    await this.httpClient.sendRequest({
      endpoint: "/auth/logout",
      method: HTTPMethod.POST,
    });
  }
}
