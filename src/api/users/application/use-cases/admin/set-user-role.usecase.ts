import {
  CannotModifySelfError,
  type IUserRepository,
  type User,
  UserNotFoundError,
  type UserRole,
} from '@api/users/domain'

import type { ISetUserRole } from '../../interfaces'

export default class SetUserRoleUseCase implements ISetUserRole {
  constructor(private readonly users: IUserRepository) {}

  async execute(userId: string, role: UserRole, actorId: string): Promise<User> {
    if (userId === actorId) throw new CannotModifySelfError()
    const user = await this.users.findById(userId)
    if (!user) throw new UserNotFoundError()
    user.changeRole(role, new Date())
    await this.users.save(user)
    return user
  }
}
