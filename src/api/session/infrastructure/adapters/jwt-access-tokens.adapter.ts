import { Inject, Injectable } from '@nestjs/common'

import { TOKEN_SERVICE } from '@common/di'
import type { ITokenService } from '@common/security'

import type { IAccessTokens } from '../../application'

@Injectable()
export class JwtAccessTokens implements IAccessTokens {
  constructor(@Inject(TOKEN_SERVICE) private readonly tokens: ITokenService) {}

  sign(claims: { sub: string; sid: string }, ttlSeconds: number): string {
    return this.tokens.signAccess(claims, ttlSeconds)
  }

  verify(token: string): { sub: string; sid: string } | null {
    try {
      return this.tokens.verifyAccess(token)
    } catch {
      return null
    }
  }
}
