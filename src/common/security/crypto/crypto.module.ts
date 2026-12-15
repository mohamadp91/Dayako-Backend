import { Module } from '@nestjs/common'

import { HASH_GENERATOR, TOKEN_SERVICE } from '../../di/common.tokens'
import { JwtTokenService } from './jwt-token.service'
import { NodeHashGenerator } from './node-hash-generator'

@Module({
  providers: [
    { provide: HASH_GENERATOR, useClass: NodeHashGenerator },
    { provide: TOKEN_SERVICE, useClass: JwtTokenService },
  ],
  exports: [HASH_GENERATOR, TOKEN_SERVICE],
})
export class CryptoModule {}
