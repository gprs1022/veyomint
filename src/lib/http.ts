import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { logger } from "@/lib/logger";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ApiErrorCode,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid request payload", details?: unknown) {
    super(400, "VALIDATION_ERROR", message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(401, "UNAUTHORIZED", message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to access this resource") {
    super(403, "FORBIDDEN", message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Requested resource not found") {
    super(404, "NOT_FOUND", message);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource already exists") {
    super(409, "CONFLICT", message);
  }
}

export class RateLimitedError extends AppError {
  constructor(
    message = "Too many requests. Please try again shortly.",
    public readonly retryAfterSeconds = 60,
  ) {
    super(429, "RATE_LIMITED", message);
  }
}

export const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "no-store, private",
} as const;

export function apiOk<T>(
  data: T,
  options?: { status?: number; meta?: Record<string, unknown>; headers?: HeadersInit },
) {
  return NextResponse.json(
    {
      ok: true,
      data,
      ...(options?.meta ? { meta: options.meta } : {}),
    },
    {
      status: options?.status ?? 200,
      headers: options?.headers,
    },
  );
}

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  options?: { details?: unknown; requestId?: string; headers?: HeadersInit },
) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(options?.requestId ? { requestId: options.requestId } : {}),
        ...(options?.details !== undefined ? { details: options.details } : {}),
      },
    },
    {
      status,
      headers: options?.headers,
    },
  );
}

export function handleApiError(err: unknown, requestId?: string, headers?: HeadersInit) {
  if (err instanceof AppError) {
    const extraHeaders =
      err instanceof RateLimitedError
        ? { ...headers, "Retry-After": String(err.retryAfterSeconds) }
        : headers;
    return apiError(err.status, err.code, err.message, {
      details: err.details,
      requestId,
      headers: extraHeaders,
    });
  }

  if (err instanceof ZodError) {
    return apiError(400, "VALIDATION_ERROR", "Invalid request input", {
      details: err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
      requestId,
      headers,
    });
  }

  logger.error({ err, requestId }, "Unhandled API error");
  return apiError(500, "INTERNAL_ERROR", "An unexpected error occurred", {
    requestId,
    headers,
  });
}

export function getClientIp(req: NextRequest): string {
  const vercelIp = req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "127.0.0.1";
}
