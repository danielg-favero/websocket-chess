import { IDeleteSessionDTO } from "../dtos/delete-session.dto";

export interface IDeleteSessionService {
  execute(dto: IDeleteSessionDTO): Promise<void>;
}
