/**
 * Application error model and HTTP mapping.
 *
 * Every error response in the API uses the envelope defined in
 * architecture.md §7. Route handlers translate thrown errors via
 * `toHttpError()` rather than hand-crafting responses inline.
 */

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "DB_UNAVAILABLE"
  | "INTERNAL_ERROR";

export interface ErrorEnvelopeBody {
  error: {
    code: ErrorCode;
    message: string;
    details?: Array<{ path: string; message: string }>;
  };
}

export interface HttpError {
  status: number;
  body: ErrorEnvelopeBody;
}

abstract class AppError extends Error {
  abstract readonly code: ErrorCode;
  abstract readonly status: number;
  readonly details?: Array<{ path: string; message: string }>;

  constructor(
    message: string,
    details?: Array<{ path: string; message: string }>,
  ) {
    super(message);
    this.name = this.constructor.name;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  readonly code = "VALIDATION_ERROR" as const;
  readonly status = 400;
}

export class NotFoundError extends AppError {
  readonly code = "NOT_FOUND" as const;
  readonly status = 404;

  constructor(resource: string, id?: string) {
    super(id ? `${resource} ${id} not found` : `${resource} not found`);
  }
}

export class DbUnavailableError extends AppError {
  readonly code = "DB_UNAVAILABLE" as const;
  readonly status = 503;

  constructor(message = "Database is unavailable") {
    super(message);
  }
}

export function toHttpError(err: unknown): HttpError {
  if (err instanceof AppError) {
    return {
      status: err.status,
      body: {
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      },
    };
  }

  return {
    status: 500,
    body: {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred",
      },
    },
  };
}
