import { Request, Response } from "express";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse
} from "@simplewebauthn/server";
import type {
  AuthenticationResponseJSON,
  AuthenticatorTransportFuture,
  RegistrationResponseJSON
} from "@simplewebauthn/types";
import { authenticator } from "otplib";
import { env } from "../config";
import { AppError } from "../errors";
import { memoryStore } from "../store/memory";
import { fromBase64Url, toBase64Url } from "../utils/random";
import { issueAccessToken, issueRefreshToken } from "../utils/tokens";

authenticator.options = { digits: 6, step: 30 };

export async function registerOptions(req: Request, res: Response) {
  const { userId, userName, displayName, deviceName } = req.body || {};
  if (!userId || !userName || !displayName) {
    throw new AppError(400, "invalid_request", "Missing user fields");
  }

  memoryStore.upsertUser({ id: userId, userName, displayName });

  const existing = memoryStore
    .listCredentialsByUser(userId)
    .filter((credential) => credential.status === "active");

  const options = await generateRegistrationOptions({
    rpName: env.rpName,
    rpID: env.rpId,
    userID: userId,
    userName,
    userDisplayName: displayName,
    timeout: 60000,
    attestationType: "none",
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "required"
    },
    excludeCredentials: existing.map((credential) => ({
      id: credential.id,
      transports: credential.transports as AuthenticatorTransportFuture[] | undefined
    }))
  });

  memoryStore.setChallenge({
    userId,
    type: "register",
    challenge: options.challenge,
    createdAt: new Date().toISOString()
  });

  res.json({ ...options, deviceName });
}

export async function registerVerify(req: Request, res: Response) {
  const { userId, deviceName, credential } = req.body || {};
  if (!userId || !credential) {
    throw new AppError(400, "invalid_request", "Missing registration payload");
  }

  const challenge = memoryStore.getChallenge(userId, "register");
  if (!challenge) {
    throw new AppError(400, "invalid_request", "Registration challenge missing");
  }

  const user = memoryStore.getUserById(userId);
  if (!user) {
    throw new AppError(404, "not_found", "User not found");
  }

  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response: credential as RegistrationResponseJSON,
      expectedChallenge: challenge.challenge,
      expectedOrigin: env.baseUrl,
      expectedRPID: env.rpId,
      requireUserVerification: true
    });
  } catch (error) {
    throw new AppError(400, "invalid_request", "Registration verification failed");
  }

  if (!verification.verified || !verification.registrationInfo) {
    throw new AppError(401, "unauthorized", "Registration not verified");
  }

  const { credentialID, credentialPublicKey, counter } =
    verification.registrationInfo;
  const credentialId = credentialID;
  const publicKey = toBase64Url(Buffer.from(credentialPublicKey));

  memoryStore.addCredential({
    id: credentialId,
    userId,
    name: deviceName || "Authenticator",
    publicKey,
    signCount: counter,
    transports: credential.response?.transports,
    status: "active",
    createdAt: new Date().toISOString()
  });
  memoryStore.clearChallenge(userId);

  res.json({ credentialId, status: "registered" });
}

export async function loginOptions(req: Request, res: Response) {
  const { userId, userName } = req.body || {};
  const user =
    (userId && memoryStore.getUserById(userId)) ||
    (userName && memoryStore.getUserByName(userName));

  if (!user) {
    throw new AppError(404, "not_found", "User not found");
  }

  const allowCredentials = memoryStore
    .listCredentialsByUser(user.id)
    .filter((credential) => credential.status === "active")
    .map((credential) => ({
      id: credential.id,
      transports: credential.transports as AuthenticatorTransportFuture[] | undefined
    }));

  const options = await generateAuthenticationOptions({
    rpID: env.rpId,
    timeout: 60000,
    allowCredentials,
    userVerification: "required"
  });

  memoryStore.setChallenge({
    userId: user.id,
    type: "login",
    challenge: options.challenge,
    createdAt: new Date().toISOString()
  });

  res.json(options);
}

export async function loginVerify(req: Request, res: Response) {
  const { userId, credentialId, assertion } = req.body || {};
  const assertionId = assertion?.id || credentialId;
  if (!userId || !assertionId || !assertion) {
    throw new AppError(400, "invalid_request", "Missing login payload");
  }

  const challenge = memoryStore.getChallenge(userId, "login");
  if (!challenge) {
    throw new AppError(400, "invalid_request", "Login challenge missing");
  }

  const credential = memoryStore.getCredential(assertionId);
  if (!credential || credential.userId !== userId) {
    throw new AppError(401, "unauthorized", "Credential not valid");
  }

  if (credential.status !== "active") {
    throw new AppError(403, "forbidden", "Credential revoked");
  }

  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response: assertion as AuthenticationResponseJSON,
      expectedChallenge: challenge.challenge,
      expectedOrigin: env.baseUrl,
      expectedRPID: env.rpId,
      authenticator: {
        credentialID: credential.id,
        credentialPublicKey: fromBase64Url(credential.publicKey),
        counter: credential.signCount,
        transports: credential.transports as AuthenticatorTransportFuture[] | undefined
      },
      requireUserVerification: true
    });
  } catch (error) {
    throw new AppError(400, "invalid_request", "Authentication verification failed");
  }

  if (!verification.verified) {
    throw new AppError(401, "unauthorized", "Authentication not verified");
  }

  credential.signCount = verification.authenticationInfo.newCounter;
  memoryStore.addCredential(credential);
  memoryStore.clearChallenge(userId);

  const accessToken = issueAccessToken();
  const refreshToken = issueRefreshToken();

  res.json({
    accessToken: accessToken.token,
    refreshToken,
    expiresIn: accessToken.expiresIn
  });
}

export function totpEnroll(req: Request, res: Response) {
  const { userId } = req.body || {};
  if (!userId) {
    throw new AppError(400, "invalid_request", "Missing userId");
  }

  const secret = authenticator.generateSecret();
  memoryStore.setTotpSecret({
    userId,
    secret,
    createdAt: new Date().toISOString()
  });

  const otpauthUrl = authenticator.keyuri(userId, env.totpIssuer, secret);
  const masked = `${secret.slice(0, 4)}...${secret.slice(-4)}`;

  res.json({ otpauthUrl, secretMasked: masked });
}

export function totpVerify(req: Request, res: Response) {
  const { userId, code } = req.body || {};
  if (!userId || !code) {
    throw new AppError(400, "invalid_request", "Missing verification payload");
  }

  const secret = memoryStore.getTotpSecret(userId);
  if (!secret) {
    throw new AppError(404, "not_found", "TOTP not enrolled");
  }

  const ok = authenticator.verify({ token: code, secret: secret.secret });
  if (!ok) {
    throw new AppError(401, "unauthorized", "Invalid TOTP code");
  }

  res.json({ status: "verified" });
}

export function recoveryStart(req: Request, res: Response) {
  const { userId } = req.body || {};
  if (!userId) {
    throw new AppError(400, "invalid_request", "Missing userId");
  }

  res.json({ status: "challenge_issued" });
}

export function recoveryComplete(req: Request, res: Response) {
  const { userId, totpCode } = req.body || {};
  if (!userId || !totpCode) {
    throw new AppError(400, "invalid_request", "Missing recovery payload");
  }

  const secret = memoryStore.getTotpSecret(userId);
  if (!secret) {
    throw new AppError(404, "not_found", "TOTP not enrolled");
  }

  const ok = authenticator.verify({ token: totpCode, secret: secret.secret });
  if (!ok) {
    throw new AppError(401, "unauthorized", "Invalid TOTP code");
  }

  res.json({ status: "recovered" });
}
