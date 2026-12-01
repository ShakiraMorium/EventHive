export interface IValidationError {
  field: string;
  message: string;
}

export class AppError extends Error {
  public statusCode: number;

  public errors?: IValidationError[];

  constructor(
    statusCode: number,
    message: string,
    errors?: IValidationError[]
  ) {
    super(message);

    this.statusCode = statusCode;

    this.errors = errors;

    this.name = "AppError";

    Error.captureStackTrace(this, this.constructor);
  }
}