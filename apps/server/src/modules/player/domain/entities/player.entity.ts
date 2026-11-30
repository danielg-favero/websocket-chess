import { Color } from "@modules/game/domain/objects/color.object";

export class Player {
  readonly id: string;
  readonly userId: string;
  readonly gameRoomId: string;
  readonly nickname: string;
  readonly color: Color;

  constructor(
    id: string,
    userId: string,
    gameRoomId: string,
    nickname: string,
    color: Color,
  ) {
    this.id = id;
    this.userId = userId;
    this.gameRoomId = gameRoomId;
    this.nickname = nickname;
    this.color = color;
  }

  belongsTo(userId: string): boolean {
    return this.userId === userId;
  }

  isWhite(): boolean {
    return this.color.isWhite();
  }

  isBlack(): boolean {
    return this.color.isBlack();
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      gameRoomId: this.gameRoomId,
      nickname: this.nickname,
      color: this.color.toJSON(),
    };
  }
}
