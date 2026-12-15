import type { AuthPrincipal, IUserRepository } from '@api/users/domain'

import type { IGetAuthPrincipal } from '../../interfaces'

export default class GetAuthPrincipalUseCase implements IGetAuthPrincipal {
  constructor(private readonly users: IUserRepository) {}

  async execute(userId: string): Promise<AuthPrincipal | null> {
    const user = await this.users.findById(userId)
    return user ? user.toPrincipal() : null
  }
}
