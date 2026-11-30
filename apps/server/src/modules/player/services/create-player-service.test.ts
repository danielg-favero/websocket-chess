import { InMemoryPlayerRepository } from "../repositories/in-memory-player-repository";

import { CreatePlayerService } from "./create-player-service";

describe("CreatePlayerService", () => {
  const playerData = {
    userId: "1",
    gameRoomId: "1",
    nickname: "test",
    color: "WHITE" as const,
  };

  it("Should create a new player", async () => {
    const createPlayerService = new CreatePlayerService(
      new InMemoryPlayerRepository(),
    );

    const player = await createPlayerService.execute(playerData);

    expect(player.id).not.toEqual(player.userId);
    expect(player.userId).toEqual("1");
    expect(player.nickname).toEqual("test");
    expect(player.isWhite()).toBe(true);
  });

  it("Should throw an error if the color is already taken", async () => {
    const createPlayerService = new CreatePlayerService(
      new InMemoryPlayerRepository(),
    );

    await createPlayerService.execute(playerData);

    await expect(
      createPlayerService.execute({ ...playerData, userId: "2" }),
    ).rejects.toThrow("Player slot is no longer available");
  });
});
