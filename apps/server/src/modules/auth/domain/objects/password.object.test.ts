import { Password } from "./password.object";

describe("Password", () => {
  it("Should hash the value and match only it", async () => {
    const password = await Password.create("12345678");

    expect(password.hash).not.toContain("12345678");
    expect(await password.matches("12345678")).toBe(true);
    expect(await password.matches("87654321")).toBe(false);
  });

  it("Should generate different hashes for the same value", async () => {
    const first = await Password.create("12345678");
    const second = await Password.create("12345678");

    expect(first.hash).not.toEqual(second.hash);
  });

  it.each(["", "1234567", "a".repeat(129)])(
    "Should throw an error if the length is invalid (%#)",
    async (value) => {
      await expect(Password.create(value)).rejects.toThrow(
        "Password must have between 8 and 128 characters",
      );
    },
  );
});
