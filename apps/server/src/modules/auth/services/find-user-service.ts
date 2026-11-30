import { NotFoundError } from "@shared/errors/not-found-error";

import { IFindUserService } from "./find-user-service.types";

import { IUserRepository } from "../repositories/user-repository.types";
import { IFindUserDTO } from "../dtos/find-user.dto";

export class FindUserService implements IFindUserService {
  constructor(private userRepository: IUserRepository) {}

  public async execute({ id }: IFindUserDTO) {
    const user = await this.userRepository.find(id);

    if (!user) {
      throw new NotFoundError(`User ${id}`);
    }

    return user;
  }
}
