import { User } from "../domain/entities/user.entity";
import { IFindUserDTO } from "../dtos/find-user.dto";

export interface IFindUserService {
  execute(dto: IFindUserDTO): Promise<User>;
}
