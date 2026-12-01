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

  // Unexpected errors

  console.error("Unexpected application error:", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });

};