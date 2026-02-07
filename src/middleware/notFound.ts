import { Request, Response } from "express";

export function notFound(req: Request, res: Response) {
  res.status(404).json({
    code: "not_found",
    message: `Route ${req.method} ${req.path} not found`,
    requestId: (req as Request & { requestId?: string }).requestId
  });
}
