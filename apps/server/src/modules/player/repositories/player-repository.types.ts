import { Player } from "../domain/entities/player.entity";

export type CreatePlayerData = Pick<
  Player,
  "userId" | "gameRoomId" | "nickname" | "color"
>;

export interface IPlayerRepository {
  create(data: CreatePlayerData): Promise<Player | null>;
  find(id: string): Promise<Player | null>;
  delete(id: string): Promise<void>;
}
