export interface OtpChallengeProps {
  id: string
  mobile: string
  codeHash: string
  attempts: number
  maxAttempts: number
  expiresAt: Date
  consumedAt: Date | null
  createdAt: Date
}

export interface SessionProps {
  id: string
  userId: string
  userAgent: string | null
  expiresAt: Date
  revokedAt: Date | null
  lastUsedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface RefreshTokenInput {
  hash: string
  expiresAt: Date
}

export type RotationResult =
  | { kind: 'rotated'; sessionId: string; userId: string }
  | { kind: 'reused'; sessionId: string; userId: string }
  | { kind: 'in_grace' }
  | { kind: 'invalid' }
