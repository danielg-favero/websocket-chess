import { ICreateUserService } from "./create-user-service.types";

import { IUserRepository } from "../repositories/user-repository.types";
import { Password } from "../domain/objects/password.object";
import { NicknameAlreadyExistsError } from "../domain/errors/nickname-already-exists";
import { ICreateUserDTO } from "../dtos/create-user.dto";

export class CreateUserService implements ICreateUserService {
  constructor(private userRepository: IUserRepository) {}

  public async execute({ nickname, password }: ICreateUserDTO) {
    const existingUser = await this.userRepository.findByNickname(nickname);

    if (existingUser) {
      throw new NicknameAlreadyExistsError(nickname);
    }

    const createdUser = await this.userRepository.create({
      nickname,
      password: await Password.create(password),
    });

    return createdUser;
  }
}
