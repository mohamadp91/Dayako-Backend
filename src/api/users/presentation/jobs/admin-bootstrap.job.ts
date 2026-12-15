import { Inject, Injectable, type OnApplicationBootstrap } from '@nestjs/common'

import { BOOTSTRAP_ADMIN, type IBootstrapAdmin } from '@api/users/application'
import { APP_LOGGER_SERVICE } from '@common/di'
import type { ILogger } from '@common/logger'

@Injectable()
export class AdminBootstrapJob implements OnApplicationBootstrap {
  constructor(
    @Inject(BOOTSTRAP_ADMIN) private readonly bootstrapAdmin: IBootstrapAdmin,
    @Inject(APP_LOGGER_SERVICE) private readonly logger: ILogger,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    try {
      await this.bootstrapAdmin.execute()
    } catch (err) {
      this.logger.error('The first administrator could not be created', {
        module: 'AdminBootstrapJob',
        operation: 'bootstrap',
        event: 'users.bootstrap.failed',
        err,
      })
    }
  }
}
