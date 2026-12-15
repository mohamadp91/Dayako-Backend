import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { FastifyRequest } from 'fastify'

import { ACCESS_POLICY_KEY, type AccessPolicy } from '@common/decorator'
import { ForbiddenError, NonOperationalError } from '@common/errors/app-error'
import { setAuthUser } from '@common/security'

import { AUTHENTICATE_REQUEST, type IAuthenticateRequest } from '../../application'
import { ACCESS_COOKIE } from '../session-cookies'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(AUTHENTICATE_REQUEST) private readonly authenticate: IAuthenticateRequest,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true
    const policy = this.reflector.getAllAndOverride<AccessPolicy | undefined>(ACCESS_POLICY_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (!policy) throw new NonOperationalError({ code: 'ACCESS_POLICY_MISSING' })
    if (policy.kind === 'public') return true

    const request = context.switchToHttp().getRequest<FastifyRequest>()
    const csrf = request.headers['x-csrf-token']
    const user = await this.authenticate.execute({
      accessToken: request.cookies?.[ACCESS_COOKIE],
      csrfToken: Array.isArray(csrf) ? csrf[0] : csrf,
      requiresCsrf: !SAFE_METHODS.has(request.method),
    })

    if (policy.kind === 'staff' && user.role !== 'admin' && !policy.roles.includes(user.role)) {
      throw new ForbiddenError()
    }
    setAuthUser(request, user)
    return true
  }
}
