import { RequestHandler } from "express";

import { authenticateUseCase, sessionCookie } from "container";

export const authenticate: RequestHandler = async (req, res, next) => {
  res.locals.user = await authenticateUseCase.execute({
    token: sessionCookie.get(req),
  });

  next();
};
