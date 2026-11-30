import { ILoginService } from "./login-service.types";

import { IUserRepository } from "../repositories/user-repository.types";
import { InvalidCredentialsError } from "../domain/errors/invalid-credentials";
import { ILoginDTO } from "../dtos/login.dto";

export class LoginService implements ILoginService {
  constructor(private userRepository: IUserRepository) {}

  public async execute({ nickname, password }: ILoginDTO) {
    const user = await this.userRepository.findByNickname(nickname);

    if (!user) {
      throw new InvalidCredentialsError();
    }

    const passwordMatches = await user.password.matches(password);

    if (!passwordMatches) {
      throw new InvalidCredentialsError();
    }

    return user;
  }
}
