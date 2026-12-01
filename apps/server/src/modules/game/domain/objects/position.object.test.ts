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

  describe("toJSON", () => {
    it("Should return the coordinates", () => {
      expect(new Position(1, 2).toJSON()).toEqual({ x: 1, y: 2 });
    });
  });
});
