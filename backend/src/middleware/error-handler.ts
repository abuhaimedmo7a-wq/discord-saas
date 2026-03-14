import type { NextFunction, Request, Response } from "express";

export function errorHandler(
  error: Error & { statusCode?: number },
  _request: Request,
  response: Response,
  _next: NextFunction
) {
  console.error(error);

  response.status(error.statusCode || 500).json({
    message: error.message || "حدث خطأ غير متوقع في الخادم."
  });
}
