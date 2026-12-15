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
  verifyAccess(token: string): AccessClaims
}
