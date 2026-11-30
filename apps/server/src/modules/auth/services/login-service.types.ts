import { User } from "../domain/entities/user.entity";
import { ILoginDTO } from "../dtos/login.dto";

export interface ILoginService {
  execute(dto: ILoginDTO): Promise<User>;
}
