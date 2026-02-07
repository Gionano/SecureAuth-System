import { Request, Response } from "express";
import { AppError } from "../errors";
import { memoryStore } from "../store/memory";

export function getPolicy(req: Request, res: Response) {
  const { userId } = req.params;
  if (!userId) {
    throw new AppError(400, "invalid_request", "Missing userId");
  }

  const policy = memoryStore.getPolicy(userId);
  res.json({ requiredFactors: policy.requiredFactors });
}

export function setPolicy(req: Request, res: Response) {
  const { userId } = req.params;
  const { requiredFactors } = req.body || {};
  if (!userId || !Array.isArray(requiredFactors)) {
    throw new AppError(400, "invalid_request", "Missing policy payload");
  }

  const normalized = requiredFactors.filter(
    (factor: string) => factor === "webauthn" || factor === "totp"
  );
  if (normalized.length === 0) {
    throw new AppError(400, "invalid_request", "No valid factors");
  }

  const policy = memoryStore.setPolicy({ userId, requiredFactors: normalized });
  res.json({ status: "updated", requiredFactors: policy.requiredFactors });
}
