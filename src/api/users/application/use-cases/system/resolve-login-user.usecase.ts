import { type AuthPrincipal, type IUserRepository, User, UserBlockedError } from '@api/users/domain'
import { NonOperationalError } from '@common/errors/app-error'

import type { IResolveLoginUser } from '../../interfaces'

export default class ResolveLoginUserUseCase implements IResolveLoginUser {
  constructor(private readonly users: IUserRepository) {}

  async execute(mobile: string): Promise<AuthPrincipal> {
    const now = new Date()
    let user = await this.users.findByMobile(mobile)
    if (!user) {
      await this.users.insertIfAbsent(User.register({ mobile }, now))
      user = await this.users.findByMobile(mobile)
    }
    if (!user) throw new NonOperationalError({ code: 'USERS_LOGIN_RESOLVE_FAILED' })
    if (user.isBlocked()) throw new UserBlockedError()

    user.recordLogin(now)
    await this.users.save(user)
    return user.toPrincipal()
  }
}
