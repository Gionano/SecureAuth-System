# SecureAuth System API (Draft)

Base path: /v1

## Auth - WebAuthn

POST /auth/webauthn/register/options
- Request
  - userId, userName, displayName, deviceName
- Response
  - challenge, rpId, rpName, userId, userName, excludeCredentials, timeout

POST /auth/webauthn/register/verify
- Request
  - userId, deviceName, credential (clientDataJSON, attestationObject)
- Response
  - credentialId, status=registered

POST /auth/webauthn/login/options
- Request
  - userId or userName
- Response
  - challenge, rpId, allowCredentials, timeout

POST /auth/webauthn/login/verify
- Request
  - userId, credentialId, assertion (clientDataJSON, authenticatorData, signature)
- Response
  - accessToken, refreshToken, expiresIn

## Auth - TOTP

POST /auth/totp/enroll
- Request
  - userId
- Response
  - otpauthUrl, secretMasked

POST /auth/totp/verify
- Request
  - userId, code
- Response
  - status=verified

## Recovery

POST /auth/recovery/start
- Request
  - userId
- Response
  - status=challenge_issued

POST /auth/recovery/complete
- Request
  - userId, totpCode, newCredential (optional)
- Response
  - status=recovered

## Device Management

GET /devices
- Response
  - devices: [{ id, name, type, status, createdAt }]

DELETE /devices/{deviceId}
- Response
  - status=revoked

## Policy (Admin)

GET /policies/{userId}
- Response
  - requiredFactors: ["webauthn", "totp"]

PUT /policies/{userId}
- Request
  - requiredFactors
- Response
  - status=updated

## Error Model

All errors return:
- code (string)
- message (string)
- requestId (string)

Common codes:
- invalid_request
- unauthorized
- forbidden
- not_found
- rate_limited
- mfa_required
