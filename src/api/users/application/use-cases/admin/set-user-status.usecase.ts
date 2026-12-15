import {
  CannotModifySelfError,
  type IUserRepository,
  type User,
  UserNotFoundError,
  type UserStatus,
} from '@api/users/domain'

import type { ISetUserStatus } from '../../interfaces'

export default class SetUserStatusUseCase implements ISetUserStatus {
  constructor(private readonly users: IUserRepository) {}

  async execute(userId: string, status: UserStatus, actorId: string): Promise<User> {
    if (userId === actorId) throw new CannotModifySelfError()
    const user = await this.users.findById(userId)
    if (!user) throw new UserNotFoundError()
    user.setStatus(status, new Date())
    await this.users.save(user)
    return user
  }
}
