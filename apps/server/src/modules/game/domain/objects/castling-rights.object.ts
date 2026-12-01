import { TColorValue } from "@websocket-chess/shared";

import {
  CASTLING_ROOK_COLUMNS,
  CASTLING_ROWS,
  KING_COLUMN,
  TCastlingRights,
  TCastlingSide,
} from "@modules/game/value-objects/castling";

import { Color } from "./color.object";
import { Position } from "./position.object";

const COLORS: TColorValue[] = ["WHITE", "BLACK"];
const SIDES: TCastlingSide[] = ["kingSide", "queenSide"];

export class CastlingRights {
  readonly value: TCastlingRights;

  constructor(value: TCastlingRights) {
    this.value = value;
  }

  static createInitial(): CastlingRights {
    return new CastlingRights({
      WHITE: { kingSide: true, queenSide: true },
      BLACK: { kingSide: true, queenSide: true },
    });
  }

  allows(color: Color, side: TCastlingSide): boolean {
    return this.value[color.value][side];
  }

  revokeAt(position: Position): void {
    COLORS.forEach((color) => {
      if (position.y !== CASTLING_ROWS[color]) return;

      SIDES.forEach((side) => {
        const isKingSquare = position.x === KING_COLUMN;
        const isRookSquare = position.x === CASTLING_ROOK_COLUMNS[side].from;

        if (isKingSquare || isRookSquare) {
          this.value[color][side] = false;
        }
      });
    });
  }

  getKey(): string {
    return COLORS.flatMap((color) =>
      SIDES.map((side) => (this.value[color][side] ? "1" : "0")),
    ).join("");
  }

  toJSON() {
    return {
      WHITE: { ...this.value.WHITE },
      BLACK: { ...this.value.BLACK },
    };
  }
}
