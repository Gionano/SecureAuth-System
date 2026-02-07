# SecureAuth System Architecture

## Goals
- Strong MFA using device-native biometrics without storing biometrics on the server.
- Immutable audit trail for auth events and credential lifecycle.
- Low-latency auth flow with clear recovery and revocation paths.

## Chosen Stack
- Backend: Node.js (TypeScript), REST APIs.
- Blockchain: Hyperledger Fabric (permissioned).
- Biometric: WebAuthn platform authenticators (Windows Hello, Touch ID).
- Backup factor: TOTP.
- Storage: Relational DB (user profiles, device list, TOTP secrets).

## Components
- auth-service
  - WebAuthn registration and login.
  - TOTP enrollment and verification.
  - Token issuance (access/refresh).
- policy-service
  - MFA requirements per user/role/tenant.
  - Risk-based checks (optional).
- audit-service
  - Writes auth events to Fabric.
- fabric-network
  - Chaincode for audit events and credential registry.
- database
  - User profile, credential metadata, TOTP secrets (encrypted).

## High-Level Data Flow

Enrollment (WebAuthn)
1) Client requests registration options.
2) auth-service creates challenge and returns options.
3) Client completes WebAuthn ceremony and posts attestation.
4) auth-service verifies, stores public key + metadata in DB.
5) audit-service writes credential hash and event to Fabric.

Login (WebAuthn)
1) Client requests login options.
2) auth-service returns challenge and allowed credentials.
3) Client completes WebAuthn assertion.
4) auth-service verifies, issues tokens.
5) audit-service writes login event to Fabric.

Recovery (TOTP)
1) User initiates recovery, proves identity with TOTP.
2) auth-service rotates credentials or enables new WebAuthn.
3) audit-service writes recovery event to Fabric.

Revocation
1) User or admin revokes credential.
2) auth-service marks credential revoked in DB.
3) audit-service writes revocation event to Fabric.

## Data Model (Server-Side)
- User
  - id, email, status, createdAt
- Credential
  - id, userId, type=webauthn, publicKey, signCount, status, createdAt
- TotpSecret
  - userId, secretEncrypted, createdAt
- AuditEvent (on-chain)
  - eventId, userId, type, timestamp, metadataHash

## Blockchain Usage
- Store only hashes and minimal metadata on-chain.
- Keep PII and public keys off-chain.
- Use Fabric endorsement policy (multi-org) for audit immutability.
