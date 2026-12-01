import { TGameRoomStatus } from "@websocket-chess/shared";

import { Color } from "@modules/game/domain/objects/color.object";
import { Player } from "@modules/player/domain/entities/player.entity";

import { GameRoomIsFinishedError } from "../errors/game-room-is-finished";
import { GameRoomNotStartedError } from "../errors/game-room-not-started";
import { GameRoomIsFullError } from "../errors/game-room-is-full";
import { PlayerNotInGameRoomError } from "../errors/player-not-in-game-room";
import { WhitePlayerNotFoundError } from "../errors/white-player-not-found";
import { BlackPlayerNotFoundError } from "../errors/black-player-not-found";

export class GameRoom {
  readonly id: string;
  readonly gameId: string;

  whitePlayer: Player | null;
  blackPlayer: Player | null;

  status: TGameRoomStatus;

  constructor(
    id: string,
    gameId: string,
    players: Player[] = [],
    status: TGameRoomStatus = "CREATED",
  ) {
    this.id = id;
    this.gameId = gameId;

    this.whitePlayer = players.find((player) => player.isWhite()) ?? null;
    this.blackPlayer = players.find((player) => player.isBlack()) ?? null;

    this.status = status;
    this.updateStatus();
  }

  get isFull(): boolean {
    return !!this.whitePlayer && !!this.blackPlayer;
  }

  public getAvailableColor(): Color {
    if (this.status === "FINISHED") {
      throw new GameRoomIsFinishedError();
    }

    if (this.isFull) {
      throw new GameRoomIsFullError();
    }

    return new Color(this.whitePlayer ? "BLACK" : "WHITE");
  }

  public addPlayer(player: Player): void {
    if (!player.color.equals(this.getAvailableColor())) {
      throw new GameRoomIsFullError();
    }

    if (player.isWhite()) {
      this.whitePlayer = player;
    } else {
      this.blackPlayer = player;
    }

    this.updateStatus();
  }

  public removePlayer(player: Player): void {
    if (player.isWhite()) {
      this.whitePlayer = null;
    } else {
      this.blackPlayer = null;
    }

    this.updateStatus();
  }

  public hasPlayer(userId: string): boolean {
    return this.getPlayers().some((player) => player.belongsTo(userId));
  }

  public getPlayer(userId: string): Player {
    const player = this.getPlayers().find((player) => player.belongsTo(userId));

    if (!player) {
      throw new PlayerNotInGameRoomError();
    }

    return player;
  }

  public startGame(): void {
    if (this.status === "FINISHED") {
      throw new GameRoomIsFinishedError();
    }

    if (!this.whitePlayer) {
      throw new WhitePlayerNotFoundError();
    }

    if (!this.blackPlayer) {
      throw new BlackPlayerNotFoundError();
    }

    this.status = "STARTED";
  }

  public finish(): void {
    this.status = "FINISHED";
  }

  public validateStarted(): void {
    if (this.status === "FINISHED") {
      throw new GameRoomIsFinishedError();
    }

    if (this.status !== "STARTED") {
      throw new GameRoomNotStartedError();
    }
  }

  private getPlayers(): Player[] {
    return [this.whitePlayer, this.blackPlayer].filter(
      (player) => player !== null,
    );
  }

  private updateStatus(): void {
    if (this.status === "FINISHED") return;

    if (this.status === "STARTED") {
      this.status = this.isFull ? "STARTED" : "FINISHED";
      return;
    }

    if (this.isFull) {
      this.status = "WAITING_GAME_START";
      return;
    }

    this.status = this.getPlayers().length ? "WAITING_OPPONENT" : "CREATED";
  }

  public toJSON() {
    return {
      id: this.id,
      gameId: this.gameId,
      whitePlayerId: this.whitePlayer ? this.whitePlayer.id : null,
      blackPlayerId: this.blackPlayer ? this.blackPlayer.id : null,
      isFull: this.isFull,
      status: this.status,
    };
  }
}
