import { InvalidSessionError } from "@modules/auth/domain/errors/invalid-session";
import { IFindUserService } from "@modules/auth/services/find-user-service.types";
import { ITokenService } from "@modules/auth/services/token-service.types";
import { IValidateSessionService } from "@modules/auth/services/validate-session-service.types";

export interface IAuthenticateUseCasePayload {
  token: string | null;
}

export class AuthenticateUseCase {
  constructor(
    private tokenService: ITokenService,
    private validateSessionService: IValidateSessionService,
    private findUserService: IFindUserService,
  ) {}

  public async execute(payload: IAuthenticateUseCasePayload) {
    const { token } = payload;

    if (!token) {
      throw new InvalidSessionError();
    }

    const tokenPayload = this.tokenService.verify(token);

    if (!tokenPayload) {
      throw new InvalidSessionError();
    }

    const session = await this.validateSessionService.execute({
      id: tokenPayload.sessionId,
      userId: tokenPayload.userId,
    });

    const user = await this.findUserService.execute({ id: session.userId });

    return user;
  }
}
