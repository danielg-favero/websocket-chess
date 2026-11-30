import { User } from "../domain/entities/user.entity";
import { ICreateUserDTO } from "../dtos/create-user.dto";

export interface ICreateUserService {
  execute(dto: ICreateUserDTO): Promise<User>;
}
