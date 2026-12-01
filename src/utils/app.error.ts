export interface IValidationError {
  field: string;
  message: string;
}

export class AppError extends Error {
  public statusCode: number;

  public errors: IValidationError[] | undefined;

  constructor(
    statusCode: number,
    message: string,
    errors?: IValidationError[]
  ) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors;

    Error.captureStackTrace(this, this.constructor);
  }
}
