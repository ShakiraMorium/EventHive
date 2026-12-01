import type {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import type { ZodType } from "zod";

interface IValidationTarget {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

export const validate = (
  schemas: IValidationTarget
): RequestHandler => {

  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {

    const errors: {
      field: string;
      message: string;
    }[] = [];

    const targets = [
      { name: "body", schema: schemas.body, value: req.body },
      { name: "params", schema: schemas.params, value: req.params },
      { name: "query", schema: schemas.query, value: req.query },
    ];

    for (const target of targets) {

      if (!target.schema) continue;

      const result = target.schema.safeParse(target.value);

      if (!result.success) {

        for (const issue of result.error.issues) {

          errors.push({
            field: [
              target.name,
              ...issue.path.map(String),
            ].join("."),
            message: issue.message,
          });

        }

      }

    }

    if (errors.length > 0) {

      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors,
      });

      return;
    }

    next();

  };

};