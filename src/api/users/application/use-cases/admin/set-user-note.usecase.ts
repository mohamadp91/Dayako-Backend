import { type IUserRepository, type User, UserNotFoundError } from '@api/users/domain'

import type { ISetUserNote } from '../../interfaces'

export default class SetUserNoteUseCase implements ISetUserNote {
  constructor(private readonly users: IUserRepository) {}

  async execute(userId: string, note: string | null, _actorId: string): Promise<User> {
    const user = await this.users.findById(userId)
    if (!user) throw new UserNotFoundError()
    user.setNote(note, new Date())
    await this.users.save(user)
    return user
  }
}
