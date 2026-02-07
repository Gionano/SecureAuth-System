# Security Model

## Biometric Handling
- Use WebAuthn platform authenticators.
- Server stores only public keys and credential metadata.
- No biometric templates are collected or stored by the system.

## Key Management
- WebAuthn public keys stored in DB with integrity checks.
- TOTP secrets encrypted at rest with KMS-managed keys.
- Access and refresh tokens signed with rotating keys.

## Transport and Storage
- TLS required for all traffic.
- Encrypt sensitive fields at rest.
- Separate secrets storage from primary DB when possible.

## Rate Limiting and Abuse Protection
- Rate limit login and recovery endpoints.
- Device and IP reputation checks (optional).
- Lock accounts after repeated failures with safe recovery.

## Recovery and Revocation
- Recovery requires TOTP plus optional admin approval.
- Revocation invalidates credential immediately and logs to chain.
- Rotate keys on recovery and device replacement.

## Audit and Compliance
- Log all auth events to Fabric.
- Log admin actions and policy changes.
- Retain logs per compliance requirements.
