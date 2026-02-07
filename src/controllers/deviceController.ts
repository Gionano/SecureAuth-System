import { Request, Response } from "express";
import { AppError } from "../errors";
import { memoryStore } from "../store/memory";

export function listDevices(req: Request, res: Response) {
  const userId = req.query.userId as string;
  if (!userId) {
    throw new AppError(400, "invalid_request", "Missing userId");
  }

  const devices = memoryStore.listCredentialsByUser(userId).map((credential) => ({
    id: credential.id,
    name: credential.name,
    type: "webauthn",
    status: credential.status,
    createdAt: credential.createdAt
  }));

  res.json({ devices });
}

export function revokeDevice(req: Request, res: Response) {
  const { deviceId } = req.params;
  if (!deviceId) {
    throw new AppError(400, "invalid_request", "Missing deviceId");
  }

  const existing = memoryStore.getCredential(deviceId);
  if (!existing) {
    throw new AppError(404, "not_found", "Device not found");
  }

  memoryStore.revokeCredential(deviceId);
  res.json({ status: "revoked" });
}
