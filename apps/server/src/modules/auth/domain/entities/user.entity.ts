import { Password } from "../objects/password.object";

export class User {
  readonly id: string;
  readonly nickname: string;
  readonly password: Password;

  constructor(id: string, nickname: string, password: Password) {
    this.id = id;
    this.nickname = nickname;
    this.password = password;
  }

  toJSON() {
    return {
      id: this.id,
      nickname: this.nickname,
    };
  }
}
