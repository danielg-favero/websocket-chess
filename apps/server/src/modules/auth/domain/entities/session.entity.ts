export class Session {
  readonly id: string;
  readonly userId: string;
  readonly expiresAt: Date;

  constructor(id: string, userId: string, expiresAt: Date) {
    this.id = id;
    this.userId = userId;
    this.expiresAt = expiresAt;
  }

  isExpired(): boolean {
    return this.expiresAt.getTime() <= Date.now();
  }

  belongsTo(userId: string): boolean {
    return this.userId === userId;
  }
}
