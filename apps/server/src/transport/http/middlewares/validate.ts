import { RequestHandler } from "express";
import { z } from "zod";

import { ValidationError } from "@shared/errors/validation-error";

export const validate =
  (schema: z.ZodType): RequestHandler =>
  (req, res, next) => {
    const { params, query, body } = req;
    const result = schema.safeParse({ params, query, body });

    if (!result.success) {
      throw new ValidationError(z.prettifyError(result.error));
    }

    res.locals.input = result.data;
    next();
  };
