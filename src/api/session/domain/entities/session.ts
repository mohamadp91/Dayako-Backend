import { randomUUID } from 'node:crypto'

import type { SessionProps } from '../value-objects'

export class Session {
  private constructor(private readonly props: SessionProps) {}

  static start(
    input: { userId: string; userAgent: string | null },
    now: Date,
    ttlMs: number,
  ): Session {
    return new Session({
      id: randomUUID(),
      userId: input.userId,
      userAgent: input.userAgent?.slice(0, 255) ?? null,
      expiresAt: new Date(now.getTime() + ttlMs),
      revokedAt: null,
      lastUsedAt: null,
      createdAt: now,
      updatedAt: now,
    })
  }

  static restore(props: SessionProps): Session {
    return new Session({ ...props })
  }

  toProps(): SessionProps {
    return { ...this.props }
  }

  get id(): string {
    return this.props.id
  }

  get userId(): string {
    return this.props.userId
  }
}
