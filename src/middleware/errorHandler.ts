import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) {
    next(err);
    return;
  }

  const requestId = (req as Request & { requestId?: string }).requestId;

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
      requestId
    });
    return;
  }

  res.status(500).json({
    code: "internal_error",
    message: "Unexpected error",
    requestId
  });
}
