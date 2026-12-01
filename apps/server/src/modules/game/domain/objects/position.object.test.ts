import { Position } from "./position.object";

describe("Position", () => {
  describe("equals", () => {
    it.each([
      [1, 2, true],
      [1, 3, false],
      [0, 2, false],
    ])("Should compare 1,2 with %i,%i as %s", (x, y, expected) => {
      expect(new Position(1, 2).equals(new Position(x, y))).toBe(expected);
    });
  });

  describe("isLightSquare", () => {
    it.each([
      [0, 0, true],
      [1, 0, false],
      [0, 7, false],
      [7, 7, true],
    ])("Should check %i,%i as %s", (x, y, expected) => {
      expect(new Position(x, y).isLightSquare()).toBe(expected);
    });
  });

  describe("toJSON", () => {
    it("Should return the coordinates", () => {
      expect(new Position(1, 2).toJSON()).toEqual({ x: 1, y: 2 });
    });
  });
});
