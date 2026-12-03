import { env } from "../config/env.js";

/**
 * Operational application error with HTTP status code and machine-readable code.
 */
export class AppError extends Error {
  constructor(statusCode, message, code = "APP_ERROR", details = undefined) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/**
 * Catch-all middleware for unmatched routes.
 */
export function notFoundHandler(req, _res, next) {
  next(
    new AppError(
      404,
      `Route ${req.method} ${req.originalUrl} not found.`,
      "NOT_FOUND"
    )
  );
}

/**
 * Centralized Express error-handling middleware.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "Malformed JSON request payload.",
      },
    });
  }

  const statusCode =
    err instanceof AppError
      ? err.statusCode
      : Number.isInteger(err?.statusCode)
        ? err.statusCode
        : 500;

  const code =
    err instanceof AppError
      ? err.code
      : statusCode === 500
        ? "INTERNAL_SERVER_ERROR"
        : "REQUEST_ERROR";

  const message =
    statusCode >= 500 && env.nodeEnv === "production"
      ? "An unexpected internal server error occurred."
      : err?.message || "An unexpected error occurred.";

  if (statusCode >= 500) {
    console.error("[ERROR]", err);
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(err instanceof AppError && err.details ? { details: err.details } : {}),
    },
  });
}
