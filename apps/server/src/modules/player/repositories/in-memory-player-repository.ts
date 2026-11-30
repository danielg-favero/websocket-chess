import { v4 as uuidv4 } from "uuid";

import { CreatePlayerData, IPlayerRepository } from "./player-repository.types";
import { Player } from "../domain/entities/player.entity";

export class InMemoryPlayerRepository implements IPlayerRepository {
  private items: Map<string, Player> = new Map();

  async create({
    userId,
    gameRoomId,
    nickname,
    color,
  }: CreatePlayerData): Promise<Player | null> {
    const isSlotTaken = [...this.items.values()].some(
      (player) =>
        player.gameRoomId === gameRoomId &&
        (player.belongsTo(userId) || player.color.equals(color)),
    );

    if (isSlotTaken) {
      return null;
    }

    const player = new Player(uuidv4(), userId, gameRoomId, nickname, color);

    this.items.set(player.id, player);

    return player;
  }

  async find(id: string): Promise<Player | null> {
    return this.items.get(id) ?? null;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
