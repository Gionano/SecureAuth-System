# SecureAuth System

Multi-factor authentication system using Node.js, WebAuthn (biometrics), TOTP, and a planned Hyperledger Fabric audit trail.

## Features
- WebAuthn registration and login with device-native biometrics.
- TOTP enrollment and verification as a backup factor.
- Policy and device management endpoints.
- In-memory data store for local development.

## Requirements
- Node.js 18+

## Quick Start
1) Install dependencies:
```
npm install
```
2) Create a local env file:
```
copy .env.example .env
```
3) Run the API:
```
npm run dev
```

API runs on `http://localhost:3000` by default.

## Environment
See `.env.example` for defaults.

- `PORT`: API port.
- `BASE_URL`: full origin used to verify WebAuthn responses (must match browser origin).
- `RP_ID`: WebAuthn RP ID (usually the host, e.g. `localhost`).
- `RP_NAME`: display name for the relying party.
- `TOTP_ISSUER`: issuer label for TOTP enrollment.

## Endpoints (base: /v1)
- `GET /health`
- `POST /auth/webauthn/register/options`
- `POST /auth/webauthn/register/verify`
- `POST /auth/webauthn/login/options`
- `POST /auth/webauthn/login/verify`
- `POST /auth/totp/enroll`
- `POST /auth/totp/verify`
- `POST /auth/recovery/start`
- `POST /auth/recovery/complete`
- `GET /devices?userId=...`
- `DELETE /devices/:deviceId`
- `GET /policies/:userId`
- `PUT /policies/:userId`

## Notes
- WebAuthn requires HTTPS in production. For local dev, `localhost` is allowed by browsers.
- Data is stored in memory and resets on restart. Wire up a DB for persistence.
- Hyperledger Fabric audit logging is planned but not implemented yet.

## Docs
- `docs/architecture.md`
- `docs/api.md`
- `docs/security.md`
- `docs/chaincode.md`
- `docs/roadmap.md`
