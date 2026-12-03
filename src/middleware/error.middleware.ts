import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { AppError } from "../utils/app.error.js";

export const globalErrorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {

  if (res.headersSent) {
    next(err);
    return;
  }

  // Custom application error

  if (err instanceof AppError) {

    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors }),
    });

    return;
  }

  // Malformed JSON request body

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });

    return;
  }

  // PostgreSQL constraint / input errors

  if (typeof err === "object" && err !== null && "code" in err) {
    const pgCode = (err as { code?: string }).code;

    if (pgCode === "23505") {
      res.status(409).json({
        success: false,
        message: "Resource already exists",
      });

      return;
    }

    if (pgCode === "22P02" || pgCode === "22003") {
      res.status(400).json({
        success: false,
        message: "Invalid input data",
      });

      return;
    }
  }

  // Unexpected errors

  console.error("Unexpected application error:", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });

};