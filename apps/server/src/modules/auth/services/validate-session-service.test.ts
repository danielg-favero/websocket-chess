import { InMemorySessionRepository } from "../repositories/in-memory-session-repository";

import { CreateSessionService } from "./create-session-service";
import { DeleteSessionService } from "./delete-session-service";
import { ValidateSessionService } from "./validate-session-service";

describe("ValidateSessionService", () => {
  const sessionRepository = new InMemorySessionRepository();
  const createSessionService = new CreateSessionService(sessionRepository);
  const deleteSessionService = new DeleteSessionService(sessionRepository);
  const validateSessionService = new ValidateSessionService(sessionRepository);

  it("Should return an active session", async () => {
    const { id } = await createSessionService.execute({ userId: "1" });

    const session = await validateSessionService.execute({ id, userId: "1" });

    expect(session.id).toEqual(id);
    expect(session.isExpired()).toBe(false);
  });

  it("Should throw an error if the session was deleted", async () => {
    const { id } = await createSessionService.execute({ userId: "1" });

    await deleteSessionService.execute({ id });

    await expect(
      validateSessionService.execute({ id, userId: "1" }),
    ).rejects.toThrow("Invalid or expired session");
  });

  it("Should throw an error if the session is expired", async () => {
    const { id } = await sessionRepository.create({
      userId: "1",
      expiresAt: new Date(0),
    });

    await expect(
      validateSessionService.execute({ id, userId: "1" }),
    ).rejects.toThrow("Invalid or expired session");
  });

  it("Should throw an error if the session belongs to another user", async () => {
    const { id } = await createSessionService.execute({ userId: "1" });

    await expect(
      validateSessionService.execute({ id, userId: "2" }),
    ).rejects.toThrow("Invalid or expired session");
  });
});
