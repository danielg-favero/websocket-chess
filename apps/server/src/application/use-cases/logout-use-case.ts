import { IDeleteSessionService } from "@modules/auth/services/delete-session-service.types";
import { ITokenService } from "@modules/auth/services/token-service.types";

export interface ILogoutUseCasePayload {
  token: string | null;
}

export class LogoutUseCase {
  constructor(
    private tokenService: ITokenService,
    private deleteSessionService: IDeleteSessionService,
  ) {}

  public async execute(payload: ILogoutUseCasePayload) {
    const { token } = payload;

    if (!token) {
      return;
    }

    const tokenPayload = this.tokenService.verify(token);

    if (!tokenPayload) {
      return;
    }

    await this.deleteSessionService.execute({ id: tokenPayload.sessionId });
  }
}
