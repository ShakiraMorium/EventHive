
import type {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from 'express';

import type { ZodType } from 'zod';

export const validate = (
  schema: ZodType
): RequestHandler => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.map(String).join('.'),
        message: issue.message,
      }));

      res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors,
      });

      return;
    }

    const parsed = result.data as { body?: unknown };

    if (parsed.body !== undefined) {
      req.body = parsed.body;
    }

    next();
  };
};
