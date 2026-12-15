import { type IUserRepository, User } from '@api/users/domain'
import type { ILogger } from '@common/logger'

import type { IBootstrapAdmin } from '../../interfaces'
import type { IUsersSettings } from '../../ports'

export default class BootstrapAdminUseCase implements IBootstrapAdmin {
  constructor(
    private readonly users: IUserRepository,
    private readonly settings: IUsersSettings,
    private readonly logger: ILogger,
  ) {}

  async execute(): Promise<boolean> {
    const mobile = this.settings.adminBootstrapMobile()
    if (!mobile || (await this.users.hasActiveAdmin())) return false

    const now = new Date()
    const existing = await this.users.findByMobile(mobile)
    const admin = existing ?? User.register({ mobile, role: 'admin' }, now)
    admin.changeRole('admin', now)
    admin.setStatus('active', now)
    await this.users.save(admin)

    this.logger.info('The first administrator was created', {
      module: 'BootstrapAdminUseCase',
      operation: 'execute',
      event: 'users.bootstrap.admin',
      resourceId: admin.id,
    })
    return true
  }
}
