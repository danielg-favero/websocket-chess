import { PrismaClient } from "../../../generated/prisma/client";

import { Color } from "@modules/game/domain/objects/color.object";

import { CreatePlayerData, IPlayerRepository } from "./player-repository.types";
import { Player } from "../domain/entities/player.entity";

export class PlayerRepository implements IPlayerRepository {
  constructor(private prisma: PrismaClient) {}

  async create({
    userId,
    gameRoomId,
    color,
  }: CreatePlayerData): Promise<Player | null> {
    const players = await this.prisma.player.createManyAndReturn({
      data: [{ userId, gameRoomId, color: color.value }],
      include: { user: true },
      skipDuplicates: true,
    });

    if (!players.length) {
      return null;
    }

    const [player] = players;

    return new Player(
      player.id,
      player.userId,
      player.gameRoomId,
      player.user.nickname,
      new Color(player.color),
    );
  }

  async find(id: string): Promise<Player | null> {
    const player = await this.prisma.player.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!player) {
      return null;
    }

    return new Player(
      player.id,
      player.userId,
      player.gameRoomId,
      player.user.nickname,
      new Color(player.color),
    );
  }

  async delete(id: string): Promise<void> {
    await this.prisma.player.deleteMany({ where: { id } });
  }
}
