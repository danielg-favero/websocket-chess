import { ICreateSessionService } from "@modules/auth/services/create-session-service.types";
import { ILoginService } from "@modules/auth/services/login-service.types";
import { ITokenService } from "@modules/auth/services/token-service.types";

export interface ILoginUseCasePayload {
  nickname: string;
  password: string;
}

export class LoginUseCase {
  constructor(
    private loginService: ILoginService,
    private createSessionService: ICreateSessionService,
    private tokenService: ITokenService,
  ) {}

  public async execute(payload: ILoginUseCasePayload) {
    const { nickname, password } = payload;

    const user = await this.loginService.execute({ nickname, password });

    const session = await this.createSessionService.execute({
      userId: user.id,
    });

    const token = this.tokenService.sign(session);

    return { user, token, expiresAt: session.expiresAt };
  }
}
