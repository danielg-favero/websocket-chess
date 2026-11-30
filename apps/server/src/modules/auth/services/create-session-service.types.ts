import { Session } from "../domain/entities/session.entity";
import { ICreateSessionDTO } from "../dtos/create-session.dto";

export interface ICreateSessionService {
  execute(dto: ICreateSessionDTO): Promise<Session>;
}
