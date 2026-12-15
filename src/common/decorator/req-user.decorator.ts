import { createParamDecorator, type ExecutionContext } from '@nestjs/common'

import { NonOperationalError } from '@common/errors'
import { type AuthUser, getAuthUser } from '@common/security'

export const ReqUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser => {
    const user = getAuthUser(context.switchToHttp().getRequest())
    if (!user) throw new NonOperationalError({ code: 'AUTH_USER_MISSING' })
    return user
  },
)
