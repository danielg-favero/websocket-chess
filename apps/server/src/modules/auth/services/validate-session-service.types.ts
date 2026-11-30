import { Session } from "../domain/entities/session.entity";
import { IValidateSessionDTO } from "../dtos/validate-session.dto";

export interface IValidateSessionService {
  execute(dto: IValidateSessionDTO): Promise<Session>;
}
