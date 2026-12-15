import { Inject, Injectable } from '@nestjs/common'

import {
  type ConfigProvider,
  getSigningSecret,
  getVerificationSecrets,
} from '@common/configuration'
import { CONFIG_PROVIDER, HASH_GENERATOR } from '@common/di'
import type { IHashGenerator } from '@common/security'

import type { ICsrfTokens } from '../../application'

@Injectable()
export class HmacCsrfTokens implements ICsrfTokens {
  constructor(
    @Inject(HASH_GENERATOR) private readonly hashes: IHashGenerator,
    @Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider,
  ) {
    getSigningSecret(config, 'CSRF_TOKEN_SECRET')
  }

  issue(sessionId: string): string {
    return this.hashes.hmacSha256(
      getSigningSecret(this.config, 'CSRF_TOKEN_SECRET'),
      `csrf:${sessionId}`,
    )
  }

  verify(token: string | undefined, sessionId: string): boolean {
    if (!token) return false
    return getVerificationSecrets(this.config, 'CSRF_TOKEN_SECRET').some((secret) =>
      this.hashes.safeEqual(token, this.hashes.hmacSha256(secret, `csrf:${sessionId}`)),
    )
  }
}
