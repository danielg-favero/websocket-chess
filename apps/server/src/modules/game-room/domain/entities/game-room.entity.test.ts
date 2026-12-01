import { TGameRoomStatus } from "@websocket-chess/shared";

import { GameRoom } from "./game-room.entity";

import { Color } from "@modules/game/domain/objects/color.object";
import { Player } from "@modules/player/domain/entities/player.entity";

import { GameRoomIsFinishedError } from "../errors/game-room-is-finished";
import { GameRoomNotStartedError } from "../errors/game-room-not-started";

const PLAYERS = [
  new Player("1", "1", "1", "white", new Color("WHITE")),
  new Player("2", "2", "1", "black", new Color("BLACK")),
];

describe("GameRoom", () => {
  describe("validateStarted", () => {
    it("Should accept a started room", () => {
      const gameRoom = new GameRoom("1", "1", PLAYERS, "STARTED");

      expect(() => gameRoom.validateStarted()).not.toThrow();
    });

    it("Should throw an error if the room is finished", () => {
      const gameRoom = new GameRoom("1", "1", PLAYERS, "FINISHED");

      expect(() => gameRoom.validateStarted()).toThrow(GameRoomIsFinishedError);
    });

    it.each<[TGameRoomStatus, Player[]]>([
      ["CREATED", []],
      ["WAITING_OPPONENT", PLAYERS.slice(0, 1)],
      ["WAITING_GAME_START", PLAYERS],
    ])("Should throw an error if the status is %s", (status, players) => {
      const gameRoom = new GameRoom("1", "1", players);

      expect(gameRoom.status).toBe(status);
      expect(() => gameRoom.validateStarted()).toThrow(GameRoomNotStartedError);
    });
  });

  describe("finish", () => {
    it("Should finish the room", () => {
      const gameRoom = new GameRoom("1", "1", PLAYERS, "STARTED");

      gameRoom.finish();

      expect(gameRoom.status).toBe("FINISHED");
    });
  });
});
