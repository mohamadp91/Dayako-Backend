export interface IHashGenerator {
  randomToken(bytes?: number): string
  randomDigits(length: number): string
  sha256(value: string): string
  hmacSha256(secret: string, value: string): string
  safeEqual(a: string, b: string): boolean
}

export interface AccessClaims {
  sub: string
  sid: string
}

export interface ITokenService {
  signAccess(claims: AccessClaims, expiresInSeconds: number): string
  /** Throws InvalidTokenError for every failure cause. */
  verifyAccess(token: string): AccessClaims
}
