import { Inject, Injectable } from '@nestjs/common'

import { HASH_GENERATOR } from '@common/di'
import type { IHashGenerator } from '@common/security'

import type { IRefreshTokens } from '../../application'

@Injectable()
export class RandomRefreshTokens implements IRefreshTokens {
  constructor(@Inject(HASH_GENERATOR) private readonly hashes: IHashGenerator) {}

  generate(): { token: string; hash: string } {
    const token = this.hashes.randomToken(32)
    return { token, hash: this.hashes.sha256(token) }
  }

  hash(token: string): string {
    return this.hashes.sha256(token)
  }
}
