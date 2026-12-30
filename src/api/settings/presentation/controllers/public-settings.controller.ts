import { Controller, Get, Inject } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { PUBLIC_READ_THROTTLE } from '@common/security'

import { GET_PUBLIC_SETTINGS, type IGetPublicSettings } from '../../application'

@Controller('settings')
@Throttle(PUBLIC_READ_THROTTLE)
export default class PublicSettingsController {
  constructor(@Inject(GET_PUBLIC_SETTINGS) private readonly getPublic: IGetPublicSettings) {}

  @Get('public')
  @Public()
  async publicController() {
    const values = await this.getPublic.execute()
    return ok('SETTINGS_PUBLIC_SUCCESS', 'common.settings.publicSuccess', { values })
  }
}
