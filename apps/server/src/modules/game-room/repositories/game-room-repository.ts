import { Prisma, PrismaClient } from "../../../generated/prisma/client";

import { Color } from "@modules/game/domain/objects/color.object";
import { Player } from "@modules/player/domain/entities/player.entity";

import {
  CreateGameRoomData,
  IGameRoomRepository,
} from "./game-room-repository.types";
import { GameRoom } from "../domain/entities/game-room.entity";

const gameRoomInclude = {
  players: { include: { user: true } },
} satisfies Prisma.GameRoomInclude;

type StoredGameRoom = Prisma.GameRoomGetPayload<{
  include: typeof gameRoomInclude;
}>;

export class GameRoomRepository implements IGameRoomRepository {
  constructor(private prisma: PrismaClient) {}

  async create({ gameId }: CreateGameRoomData): Promise<GameRoom> {
    const gameRoom = await this.prisma.gameRoom.create({ data: { gameId } });

    return new GameRoom(gameRoom.id, gameRoom.gameId);
  }

  async find(id: string): Promise<GameRoom | null> {
    const gameRoom = await this.prisma.gameRoom.findUnique({
      where: { id },
      include: gameRoomInclude,
    });

    if (!gameRoom) {
      return null;
    }

    return this.toEntity(gameRoom);
  }

  async list(limit: number): Promise<GameRoom[]> {
    const gameRooms = await this.prisma.gameRoom.findMany({
      include: gameRoomInclude,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      take: limit,
    });

    return gameRooms.map((gameRoom) => this.toEntity(gameRoom));
  }

  async update(id: string, gameRoom: GameRoom): Promise<GameRoom | null> {
    const { count } = await this.prisma.gameRoom.updateMany({
      where: { id },
      data: { status: gameRoom.status },
    });

    if (!count) {
      return null;
    }

    return gameRoom;
  }

  private toEntity(gameRoom: StoredGameRoom): GameRoom {
    const players = gameRoom.players.map(
      (player) =>
        new Player(
          player.id,
          player.userId,
          player.gameRoomId,
          player.user.nickname,
          new Color(player.color),
        ),
    );

    return new GameRoom(
      gameRoom.id,
      gameRoom.gameId,
      players,
      gameRoom.status,
    );
  }
}
