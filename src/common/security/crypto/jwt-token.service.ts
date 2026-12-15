import { Inject, Injectable } from '@nestjs/common'
import jwt from 'jsonwebtoken'

import type { ConfigProvider } from '../../configuration/config.provider'
import { getSigningSecret, getVerificationSecrets } from '../../configuration/secrets'
import { CONFIG_PROVIDER } from '../../di/common.tokens'
import { ValidationError } from '../../errors/app-error'
import type { AccessClaims, ITokenService } from './crypto.interfaces'

const ISSUER = 'dayako-api'
const AUDIENCE = 'dayako-web'

export class InvalidTokenError extends ValidationError {
  constructor() {
    super({ code: 'INVALID_TOKEN' })
  }
}

@Injectable()
export class JwtTokenService implements ITokenService {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {
    getSigningSecret(config, 'ACCESS_TOKEN_SECRET') // fail at boot when missing or weak
  }

  signAccess(claims: AccessClaims, expiresInSeconds: number): string {
    return jwt.sign(
      { sid: claims.sid, typ: 'access' },
      getSigningSecret(this.config, 'ACCESS_TOKEN_SECRET'),
      {
        algorithm: 'HS256',
        subject: claims.sub,
        issuer: ISSUER,
        audience: AUDIENCE,
        expiresIn: expiresInSeconds,
      },
    )
  }

  verifyAccess(token: string): AccessClaims {
    for (const secret of getVerificationSecrets(this.config, 'ACCESS_TOKEN_SECRET')) {
      try {
        const payload = jwt.verify(token, secret, {
          algorithms: ['HS256'], // never an algorithm chosen by the token
          issuer: ISSUER,
          audience: AUDIENCE,
        })
        if (
          typeof payload === 'object' &&
          payload.typ === 'access' &&
          typeof payload.sub === 'string' &&
          typeof payload.sid === 'string'
        ) {
          return { sub: payload.sub, sid: payload.sid }
        }
      } catch {
        // try the previous secret, if any
      }
    }
    throw new InvalidTokenError()
  }
}
