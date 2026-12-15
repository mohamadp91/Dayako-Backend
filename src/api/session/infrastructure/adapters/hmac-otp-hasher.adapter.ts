import { Inject, Injectable } from '@nestjs/common'

import { type ConfigProvider, requireStrongSecret } from '@common/configuration'
import { CONFIG_PROVIDER, HASH_GENERATOR } from '@common/di'
import type { IHashGenerator } from '@common/security'

import type { IOtpHasher } from '../../application'

@Injectable()
export class HmacOtpHasher implements IOtpHasher {
  constructor(
    @Inject(HASH_GENERATOR) private readonly hashes: IHashGenerator,
    @Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider,
  ) {
    requireStrongSecret(config, 'OTP_HASH_SECRET')
  }

  generateCode(): string {
    return this.hashes.randomDigits(6)
  }

  hash(mobile: string, code: string): string {
    return this.hashes.hmacSha256(
      requireStrongSecret(this.config, 'OTP_HASH_SECRET'),
      `${mobile}:${code}`,
    )
  }

  matches(storedHash: string, mobile: string, code: string): boolean {
    return this.hashes.safeEqual(storedHash, this.hash(mobile, code))
  }
}
