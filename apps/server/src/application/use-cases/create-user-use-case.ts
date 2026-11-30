import { ICreateUserService } from "@modules/auth/services/create-user-service.types";

export interface ICreateUserUseCasePayload {
  nickname: string;
  password: string;
}

export class CreateUserUseCase {
  constructor(private createUserService: ICreateUserService) {}

  public async execute(payload: ICreateUserUseCasePayload) {
    const { nickname, password } = payload;

    const user = await this.createUserService.execute({ nickname, password });

    return user;
  }
}
