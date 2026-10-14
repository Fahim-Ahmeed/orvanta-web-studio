
import type {
  NextFunction,
  Request,
  Response,
} from "express";

type HttpError = Error & {
  status?: number;
  statusCode?: number;
  type?: string;
};

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (res.headersSent) {
  _next(error);
  return;
}

  const httpError =
    error instanceof Error ? (error as HttpError) : null;

  const status = httpError?.status ?? httpError?.statusCode;
  const errorType = httpError?.type;

  if (status === 400 || errorType === "entity.parse.failed") {
    res.status(400).json({
      success: false,
      message: "Invalid JSON payload.",
    });
    return;
  }

  if (status === 413 || errorType === "entity.too.large") {
    res.status(413).json({
      success: false,
      message: "Request payload is too large.",
    });
    return;
  }

  console.error("API request failed:", {
    message: httpError?.message ?? "Unknown error",
    method: _req.method,
    path: _req.originalUrl,
  });

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
}
