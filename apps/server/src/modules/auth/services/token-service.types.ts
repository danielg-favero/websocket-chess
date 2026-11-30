import { Session } from "../domain/entities/session.entity";

export interface ITokenPayload {
  sessionId: string;
  userId: string;
}

export interface ITokenService {
  sign(session: Session): string;
  verify(token: string): ITokenPayload | null;
}
