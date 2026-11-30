import jwt from "jsonwebtoken";
import { z } from "zod";

import { ITokenPayload, ITokenService } from "./token-service.types";

import { Session } from "../domain/entities/session.entity";

const ALGORITHM = "HS256";

const claimsSchema = z.object({
  sid: z.uuid(),
  sub: z.uuid(),
  exp: z.number(),
});

export class TokenService implements ITokenService {
  constructor(private secret: string) {}

  public sign(session: Session): string {
    const claims = {
      sid: session.id,
      sub: session.userId,
      exp: Math.floor(session.expiresAt.getTime() / 1000),
    };

    return jwt.sign(claims, this.secret, { algorithm: ALGORITHM });
  }

  public verify(token: string): ITokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.secret, {
        algorithms: [ALGORITHM],
      });
      const { sid, sub } = claimsSchema.parse(decoded);

      return { sessionId: sid, userId: sub };
    } catch {
      return null;
    }
  }
}
