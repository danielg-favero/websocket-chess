import { InMemoryUserRepository } from "../repositories/in-memory-user-repository";

import { CreateUserService } from "./create-user-service";
import { LoginService } from "./login-service";

describe("LoginService", () => {
  const userRepository = new InMemoryUserRepository();
  const loginService = new LoginService(userRepository);

  beforeAll(async () => {
    await new CreateUserService(userRepository).execute({
      nickname: "test",
      password: "12345678",
    });
  });

  it("Should return the user when the credentials are valid", async () => {
    const user = await loginService.execute({
      nickname: "test",
      password: "12345678",
    });

    expect(user.nickname).toEqual("test");
  });

  it("Should throw an error if the password is wrong", async () => {
    await expect(
      loginService.execute({ nickname: "test", password: "wrong" }),
    ).rejects.toThrow("Invalid nickname or password");
  });

  it("Should throw an error if the user does not exist", async () => {
    await expect(
      loginService.execute({ nickname: "unknown", password: "12345678" }),
    ).rejects.toThrow("Invalid nickname or password");
  });
});
