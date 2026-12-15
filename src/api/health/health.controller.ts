import { Controller, Get, Inject } from '@nestjs/common'
import { SkipThrottle } from '@nestjs/throttler'

import { ok } from '@common/api'
import type { IDatabaseHealth } from '@common/db'
import { Public } from '@common/decorator'
import { DATABASE_HEALTH } from '@common/di'

import { HealthNotReadyError } from './health.errors'

@Controller('health')
@Public()
@SkipThrottle()
export class HealthController {
  constructor(@Inject(DATABASE_HEALTH) private readonly database: IDatabaseHealth) {}

  @Get('live')
  liveController() {
    return ok('HEALTH_LIVE', 'common.health.liveSuccess', { status: 'ok' })
  }

  @Get('ready')
  async readyController() {
    if (!(await this.database.ping())) throw new HealthNotReadyError()
    return ok('HEALTH_READY', 'common.health.readySuccess', { status: 'ok' })
  }
}
