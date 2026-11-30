import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

import { Session } from "../domain/entities/session.entity";
import { TokenService } from "./token-service";

describe("TokenService", () => {
  const secret = "a".repeat(32);
  const tokenService = new TokenService(secret);
  const session = new Session(
    uuidv4(),
    uuidv4(),
    new Date(Date.now() + 60_000),
  );

  it("Should verify a token it signed", () => {
    expect(tokenService.verify(tokenService.sign(session))).toEqual({
      sessionId: session.id,
      userId: session.userId,
    });
  });

  it("Should return null if the token was signed with another secret", () => {
    const token = new TokenService("b".repeat(32)).sign(session);

    expect(tokenService.verify(token)).toBeNull();
  });

  it("Should return null if the token is expired", () => {
    const expired = new Session(session.id, session.userId, new Date(0));

    expect(tokenService.verify(tokenService.sign(expired))).toBeNull();
  });

  it("Should return null if the token is not signed", () => {
    const token = jwt.sign(
      { sid: session.id, sub: session.userId, exp: 9999999999 },
      "",
      { algorithm: "none" },
    );

    expect(tokenService.verify(token)).toBeNull();
  });

  it("Should return null if the claims are missing", () => {
    expect(tokenService.verify(jwt.sign({}, secret))).toBeNull();
    expect(tokenService.verify("not-a-token")).toBeNull();
  });
});
