import { type IUserRepository, type User, UserNotFoundError } from '@api/users/domain'

import type { IUpdateMe } from '../../interfaces'

export default class UpdateMeUseCase implements IUpdateMe {
  constructor(private readonly users: IUserRepository) {}

  async execute(userId: string, command: { firstName: string; lastName: string }): Promise<User> {
    const user = await this.users.findById(userId)
    if (!user) throw new UserNotFoundError()
    user.updateProfile(command, new Date())
    await this.users.save(user)
    return user
  }
}
