export type ErrorKind =
  | "config_missing"
  | "invalid_input"
  | "auth_failed"
  | "website_not_found"
  | "umami_http_error"
  | "network_timeout"
  | "network_error"
  | "internal_error";

export class AppError extends Error {
  readonly kind: ErrorKind;
  readonly statusCode: number | undefined;
  readonly details: Record<string, unknown> | undefined;

  constructor(
    kind: ErrorKind,
    message: string,
    options?: {
      statusCode?: number | undefined;
      details?: Record<string, unknown> | undefined;
      cause?: unknown;
    },
  ) {
    super(message, options?.cause ? { cause: options.cause } : undefined);
    this.name = new.target.name;
    this.kind = kind;
    this.statusCode = options?.statusCode;
    this.details = options?.details;
  }
}

export class ConfigError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("config_missing", message, { details });
  }
}

export class InvalidInputError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("invalid_input", message, { details });
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("auth_failed", message, { statusCode: 401, details });
  }
}

export class WebsiteNotFoundError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("website_not_found", message, { statusCode: 404, details });
  }
}

export class UmamiHttpError extends AppError {
  constructor(
    statusCode: number,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super("umami_http_error", message, { statusCode, details });
  }
}

export class TimeoutError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("network_timeout", message, { details });
  }
}

export class NetworkError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("network_error", message, { details });
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function toErrorPayload(error: unknown): Record<string, unknown> {
  if (isAppError(error)) {
    return {
      type: error.kind,
      message: error.message,
      statusCode: error.statusCode,
      details: error.details,
    };
  }

  if (error instanceof Error) {
    return {
      type: "internal_error",
      message: error.message,
    };
  }

  return {
    type: "internal_error",
    message: "An unknown error occurred.",
  };
}
