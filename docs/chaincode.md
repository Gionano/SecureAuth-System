# Hyperledger Fabric Chaincode (Draft)

## Chaincode Packages

1) auditcc
- Purpose: immutable audit trail for auth events.
- Key: eventId
- Value: AuditEvent JSON

AuditEvent fields:
- eventId
- userId
- type (register, login, recovery, revoke, fail)
- timestamp
- metadataHash (hash of off-chain metadata)

Functions:
- PutAuditEvent(eventId, eventJson)
- GetAuditEvent(eventId)
- QueryAuditByUser(userId)
- QueryAuditByTimeRange(fromTs, toTs)

2) registrycc
- Purpose: credential registry (hashes only).
- Key: userId:credentialId
- Value: CredentialRecord JSON

CredentialRecord fields:
- userId
- credentialId
- publicKeyHash
- status (active, revoked)
- createdAt
- revokedAt (optional)
- reason (optional)

Functions:
- PutCredentialRecord(userId, credentialId, publicKeyHash, createdAt)
- RevokeCredential(userId, credentialId, reason, revokedAt)
- GetCredentialRecord(userId, credentialId)
- ListCredentialsByUser(userId)

## Endorsement and Access Control
- auditcc writes require endorsement from at least two orgs.
- registrycc writes require auth-service org endorsement plus audit org.
- Read access can be limited to auditor orgs.

## Events
- Emit event "audit_event_created" on PutAuditEvent.
- Emit event "credential_revoked" on RevokeCredential.

## Off-Chain Linkage
- Off-chain metadata (IP, device, risk scores) is stored in DB.
- metadataHash is recorded on-chain for integrity verification.
