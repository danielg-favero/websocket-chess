import { TMoveType } from "@websocket-chess/shared";

import { Position } from "./position.object";

export class Move {
  from: Position;
  to: Position;
  type: TMoveType;

  constructor(from: Position, to: Position, type: TMoveType) {
    this.from = from;
    this.to = to;
    this.type = type;
  }

  toJSON() {
    return {
      from: this.from.toJSON(),
      to: this.to.toJSON(),
      type: this.type,
    };
  }
}
