import { CreateGameService } from "./create-game-service";
import { UpdateGameService } from "./update-game-service";

import { Position } from "../domain/objects/position.object";
import { InMemoryGameRepository } from "../repositories/in-memory-game-repository";

describe("UpdateGameService", () => {
  it("Should update a game and increment its version", async () => {
    const gameRepository = new InMemoryGameRepository();
    const updateGameService = new UpdateGameService(gameRepository);
    const game = await new CreateGameService(gameRepository).execute();

    game.start();
    game.move(new Position(4, 6), new Position(4, 4));

    const updatedGame = await updateGameService.execute({ game });

    expect(updatedGame.version).toEqual(1);
    expect(updatedGame.turn.isBlack()).toBe(true);
  });

  it("Should throw an error if the game was changed in the meantime", async () => {
    const gameRepository = new InMemoryGameRepository();
    const updateGameService = new UpdateGameService(gameRepository);
    const game = await new CreateGameService(gameRepository).execute();

    await updateGameService.execute({ game });

    await expect(updateGameService.execute({ game })).rejects.toThrow(
      "Game was changed by another move",
    );
  });
});
