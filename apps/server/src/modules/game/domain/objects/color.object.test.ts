import { Color } from "./color.object";

describe("Color", () => {
  describe("opposite", () => {
    it("Should return black for white", () => {
      expect(new Color("WHITE").opposite()).toEqual(new Color("BLACK"));
    });

    it("Should return white for black", () => {
      expect(new Color("BLACK").opposite()).toEqual(new Color("WHITE"));
    });
  });
});
