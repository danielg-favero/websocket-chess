import { version } from "uuid";

import { InMemoryUserRepository } from "../repositories/in-memory-user-repository";

import { CreateUserService } from "./create-user-service";

describe("CreateUserService", () => {
  it("Should create a new user with a hashed password", async () => {
    const userRepository = new InMemoryUserRepository();
    const createUserService = new CreateUserService(userRepository);

    const user = await createUserService.execute({
      nickname: "test",
      password: "12345678",
    });

    expect(version(user.id)).toEqual(4);
    expect(user.nickname).toEqual("test");
    expect(await user.password.matches("12345678")).toBe(true);
    expect(user.toJSON()).toEqual({ id: user.id, nickname: "test" });
  });

  it("Should throw an error if the nickname already exists", async () => {
    const userRepository = new InMemoryUserRepository();
    const createUserService = new CreateUserService(userRepository);

    await createUserService.execute({
      nickname: "test",
      password: "12345678",
    });

    await expect(
      createUserService.execute({
        nickname: "test",
        password: "87654321",
      }),
    ).rejects.toThrow("Nickname test already exists");
  });
});
