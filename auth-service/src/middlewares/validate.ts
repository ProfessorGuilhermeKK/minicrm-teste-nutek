import type { Request, Response, NextFunction } from "express";
import type { z } from "zod";

export function validate<T extends z.ZodType>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({ body: req.body, query: req.query });
    if (!result.success) {
      const first = result.error.errors[0];
      const message = first ? `${first.path.join(".")}: ${first.message}` : "Validation failed";
      next(new Error(`VALIDATION:${message}`));
      return;
    }
    (req as Request & { validated: z.infer<T> }).validated = result.data;
    next();
  };
}
