import { IDeletePlayerDTO } from "../dtos/delete-player.dto";

export interface IDeletePlayerService {
  execute(dto: IDeletePlayerDTO): Promise<void>;
}
