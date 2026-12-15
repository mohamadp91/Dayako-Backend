import {
  CannotModifySelfError,
  type IUserRepository,
  type StaffRole,
  User,
} from '@api/users/domain'
import { NonOperationalError } from '@common/errors'

import type { ICreateStaff } from '../../interfaces'

export default class CreateStaffUseCase implements ICreateStaff {
  constructor(private readonly users: IUserRepository) {}

  async execute(
    command: { mobile: string; role: StaffRole; firstName?: string; lastName?: string },
    actorId: string,
  ): Promise<User> {
    const now = new Date()
    const existing = await this.users.findByMobile(command.mobile)
    if (existing) {
      if (existing.id === actorId) throw new CannotModifySelfError()
      existing.changeRole(command.role, now)
      await this.users.save(existing)
      return existing
    }

    await this.users.insertIfAbsent(User.register(command, now))
    const stored = await this.users.findByMobile(command.mobile)
    if (!stored) throw new NonOperationalError({ code: 'USERS_STAFF_CREATE_FAILED' })
    if (stored.role !== command.role) {
      stored.changeRole(command.role, now)
      await this.users.save(stored)
    }
    return stored
  }
}
