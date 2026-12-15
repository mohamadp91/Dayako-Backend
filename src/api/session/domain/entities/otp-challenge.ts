import { randomUUID } from 'node:crypto'

import type { OtpChallengeProps } from '../value-objects'

export class OtpChallenge {
  private constructor(private readonly props: OtpChallengeProps) {}

  static issue(
    input: { mobile: string; codeHash: string; ttlMs: number; maxAttempts: number },
    now: Date = new Date(),
  ): OtpChallenge {
    return new OtpChallenge({
      id: randomUUID(),
      mobile: input.mobile,
      codeHash: input.codeHash,
      attempts: 0,
      maxAttempts: input.maxAttempts,
      expiresAt: new Date(now.getTime() + input.ttlMs),
      consumedAt: null,
      createdAt: now,
    })
  }

  static restore(props: OtpChallengeProps): OtpChallenge {
    return new OtpChallenge({ ...props })
  }

  toProps(): OtpChallengeProps {
    return { ...this.props }
  }

  get id(): string {
    return this.props.id
  }

  get codeHash(): string {
    return this.props.codeHash
  }

  get createdAt(): Date {
    return this.props.createdAt
  }

  isExhausted(): boolean {
    return this.props.attempts >= this.props.maxAttempts
  }
}
