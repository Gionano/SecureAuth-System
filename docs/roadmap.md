# Implementation Roadmap and Testing

## Phase 1 - MVP
- WebAuthn registration and login.
- TOTP enrollment and verification.
- Fabric audit logging (auditcc).
- Basic policy enforcement (required factors).

## Phase 2 - Beta
- Credential registry chaincode (registrycc).
- Recovery flows and revocation management.
- Admin policy endpoints and UI (if needed).

## Phase 3 - GA
- Risk-based MFA (device/IP signals).
- Multi-tenant support and org governance on Fabric.
- Security hardening and compliance reporting.

## Testing Strategy
- Unit tests: WebAuthn verification, TOTP validation, policy logic.
- Integration tests: full auth flows with DB and Fabric.
- Security tests: rate limiting, replay prevention, token abuse.
- Load tests: login concurrency and Fabric write throughput.

## CI/CD
- Lint and unit tests on every commit.
- Integration suite on merge to main.
- Signed build artifacts and dependency audits.
