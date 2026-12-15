import { type IUserRepository, type User, UserNotFoundError } from '@api/users/domain'

import type { IGetMe } from '../../interfaces'

export default class GetMeUseCase implements IGetMe {
  constructor(private readonly users: IUserRepository) {}

  async execute(userId: string): Promise<User> {
    const user = await this.users.findById(userId)
    if (!user) throw new UserNotFoundError()
    return user
  }
}
