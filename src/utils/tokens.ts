import { randomBase64Url } from "./random";

export function issueAccessToken(): { token: string; expiresIn: number } {
  return { token: randomBase64Url(32), expiresIn: 900 };
}

export function issueRefreshToken(): string {
  return randomBase64Url(48);
}
