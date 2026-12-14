import { Module } from '@nestjs/common'

import { DatabaseModule } from '@common/db'

import { HealthController } from './health.controller'

@Module({
  imports: [DatabaseModule],
  controllers: [HealthController],
})
export class HealthModule {}
