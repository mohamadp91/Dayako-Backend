import type { ISessionRepository } from '../../../domain'
import type { ILogoutAll } from '../../interfaces'

export default class LogoutAllUseCase implements ILogoutAll {
  constructor(private readonly sessions: ISessionRepository) {}

  async execute(userId: string): Promise<void> {
    await this.sessions.revokeAllForUser(userId, new Date())
  }
}
