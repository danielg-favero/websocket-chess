import { CookieOptions, Request, Response } from "express";

export class SessionCookie {
  private readonly name = "session";
  private readonly options: CookieOptions;

  constructor(isProduction: boolean) {
    this.options = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
    };
  }

  public set(res: Response, token: string, expiresAt: Date): void {
    res.cookie(this.name, token, { ...this.options, expires: expiresAt });
  }

  public get(req: Pick<Request, "cookies">): string | null {
    const token: unknown = req.cookies[this.name];

    return typeof token === "string" ? token : null;
  }

  public clear(res: Response): void {
    res.clearCookie(this.name, this.options);
  }
}
