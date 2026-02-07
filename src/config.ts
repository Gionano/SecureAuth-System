export const env = {
  port: parseInt(process.env.PORT || "3000", 10),
  baseUrl: process.env.BASE_URL || "http://localhost:3000",
  rpId: process.env.RP_ID || "localhost",
  rpName: process.env.RP_NAME || "SecureAuth System",
  totpIssuer: process.env.TOTP_ISSUER || "SecureAuth"
};
