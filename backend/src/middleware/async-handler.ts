import type { NextFunction, Request, Response } from "express";

export function asyncHandler(
  handler: (request: any, response: Response, next: NextFunction) => Promise<unknown>
) {
  return (request: Request, response: Response, next: NextFunction) => {
    handler(request, response, next).catch(next);
  };
}
