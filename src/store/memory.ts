export type User = {
  id: string;
  userName: string;
  displayName: string;
};

export type Credential = {
  id: string;
  userId: string;
  name: string;
  publicKey: string;
  signCount: number;
  transports?: string[];
  status: "active" | "revoked";
  createdAt: string;
};

export type Challenge = {
  userId: string;
  type: "register" | "login";
  challenge: string;
  createdAt: string;
};

export type TotpSecret = {
  userId: string;
  secret: string;
  createdAt: string;
};

export type Policy = {
  userId: string;
  requiredFactors: Array<"webauthn" | "totp">;
};

const users = new Map<string, User>();
const credentials = new Map<string, Credential>();
const challenges = new Map<string, Challenge>();
const totpSecrets = new Map<string, TotpSecret>();
const policies = new Map<string, Policy>();

export const memoryStore = {
  upsertUser(user: User): User {
    users.set(user.id, user);
    return user;
  },

  getUserById(userId: string): User | undefined {
    return users.get(userId);
  },

  getUserByName(userName: string): User | undefined {
    for (const user of users.values()) {
      if (user.userName === userName) {
        return user;
      }
    }
    return undefined;
  },

  addCredential(credential: Credential): Credential {
    credentials.set(credential.id, credential);
    return credential;
  },

  getCredential(credentialId: string): Credential | undefined {
    return credentials.get(credentialId);
  },

  listCredentialsByUser(userId: string): Credential[] {
    return Array.from(credentials.values()).filter(
      (credential) => credential.userId === userId
    );
  },

  revokeCredential(credentialId: string): void {
    const credential = credentials.get(credentialId);
    if (credential) {
      credential.status = "revoked";
      credentials.set(credentialId, credential);
    }
  },

  setChallenge(challenge: Challenge): void {
    challenges.set(challenge.userId, challenge);
  },

  getChallenge(userId: string, type: Challenge["type"]): Challenge | undefined {
    const challenge = challenges.get(userId);
    if (!challenge || challenge.type !== type) {
      return undefined;
    }
    return challenge;
  },

  clearChallenge(userId: string): void {
    challenges.delete(userId);
  },

  setTotpSecret(totpSecret: TotpSecret): void {
    totpSecrets.set(totpSecret.userId, totpSecret);
  },

  getTotpSecret(userId: string): TotpSecret | undefined {
    return totpSecrets.get(userId);
  },

  getPolicy(userId: string): Policy {
    const existing = policies.get(userId);
    if (existing) {
      return existing;
    }
    const policy: Policy = { userId, requiredFactors: ["webauthn", "totp"] };
    policies.set(userId, policy);
    return policy;
  },

  setPolicy(policy: Policy): Policy {
    policies.set(policy.userId, policy);
    return policy;
  }
};
