import { TColorValue } from "@websocket-chess/shared";

import { TCastlingSide } from "@modules/game/value-objects/castling";

import { CastlingRights } from "./castling-rights.object";
import { Color } from "./color.object";
import { Position } from "./position.object";

const ALL: Array<[TColorValue, TCastlingSide]> = [
  ["WHITE", "kingSide"],
  ["WHITE", "queenSide"],
  ["BLACK", "kingSide"],
  ["BLACK", "queenSide"],
];

function getAllowed(rights: CastlingRights) {
  return ALL.filter(([color, side]) => rights.allows(new Color(color), side));
}

describe("CastlingRights", () => {
  describe("createInitial", () => {
    it("Should allow every castling", () => {
      expect(getAllowed(CastlingRights.createInitial())).toEqual(ALL);
    });
  });

  describe("revokeAt", () => {
    it.each<[TColorValue, number]>([
      ["WHITE", 7],
      ["BLACK", 0],
    ])("Should revoke both sides at the %s king square", (color, y) => {
      const rights = CastlingRights.createInitial();

      rights.revokeAt(new Position(4, y));

      expect(getAllowed(rights)).toEqual(ALL.filter(([c]) => c !== color));
    });

    it.each<[TColorValue, TCastlingSide, number, number]>([
      ["WHITE", "kingSide", 7, 7],
      ["WHITE", "queenSide", 0, 7],
      ["BLACK", "kingSide", 7, 0],
      ["BLACK", "queenSide", 0, 0],
    ])("Should only revoke the %s %s at its rook square", (color, side, x, y) => {
      const rights = CastlingRights.createInitial();

      rights.revokeAt(new Position(x, y));

      expect(getAllowed(rights)).toEqual(
        ALL.filter(([c, s]) => c !== color || s !== side),
      );
    });

    it.each([
      [4, 4],
      [0, 4],
      [3, 7],
      [1, 0],
    ])("Should not revoke anything at %i,%i", (x, y) => {
      const rights = CastlingRights.createInitial();

      rights.revokeAt(new Position(x, y));

      expect(getAllowed(rights)).toEqual(ALL);
    });
  });

  describe("toJSON", () => {
    it("Should return a copy of the rights", () => {
      const rights = CastlingRights.createInitial();
      const json = rights.toJSON();

      rights.revokeAt(new Position(4, 7));

      expect(json.WHITE).toEqual({ kingSide: true, queenSide: true });
      expect(rights.toJSON().WHITE).toEqual({
        kingSide: false,
        queenSide: false,
      });
    });
  });
});
