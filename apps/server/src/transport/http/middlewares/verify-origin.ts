import { RequestHandler } from "express";

import { env } from "@config/env";

import { ForbiddenError } from "@shared/errors/forbidden-error";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

export const verifyOrigin: RequestHandler = (req, _res, next) => {
  const { origin } = req.headers;

  if (origin && origin !== env.WEB_ORIGIN && !SAFE_METHODS.includes(req.method)) {
    throw new ForbiddenError("Origin not allowed");
  }

  next();
};
