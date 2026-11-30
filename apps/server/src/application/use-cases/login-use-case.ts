import { ILoginService } from "@modules/auth/services/login-service.types";

export interface ILoginUseCasePayload {
  nickname: string;
  password: string;
}

export class LoginUseCase {
  constructor(private loginService: ILoginService) {}

  public async execute(payload: ILoginUseCasePayload) {
    const { nickname, password } = payload;

    const user = await this.loginService.execute({ nickname, password });

    return user;
  }
}
