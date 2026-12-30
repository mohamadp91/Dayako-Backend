import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
} from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { AdminOnly, ReqUser } from '@common/decorator'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  GET_SETTINGS,
  type IGetSettings,
  type IListIntegrations,
  type ITestIntegration,
  type IUpdateSettings,
  LIST_INTEGRATIONS,
  TEST_INTEGRATION,
  UPDATE_SETTINGS,
} from '../../application'
import { MobileRequiredError } from '../../domain'
import {
  IntegrationParamSchema,
  type TestIntegrationBody,
  TestIntegrationSchema,
  type UpdateSettingsBody,
  UpdateSettingsSchema,
} from '../dto'
import { SettingsPresenter } from '../presenters'

const updatePipe = new ZodValidationPipe(UpdateSettingsSchema)
const keyPipe = new ZodValidationPipe(IntegrationParamSchema)
const testPipe = new ZodValidationPipe(TestIntegrationSchema)

@Controller('admin/settings')
@Throttle(ADMIN_THROTTLE)
@AdminOnly()
export default class AdminSettingsController {
  constructor(
    @Inject(GET_SETTINGS) private readonly getSettings: IGetSettings,
    @Inject(UPDATE_SETTINGS) private readonly updateSettings: IUpdateSettings,
    @Inject(LIST_INTEGRATIONS) private readonly listIntegrations: IListIntegrations,
    @Inject(TEST_INTEGRATION) private readonly testIntegration: ITestIntegration,
  ) {}

  @Get()
  async getController() {
    return ok(
      'SETTINGS_LIST_SUCCESS',
      'common.settings.listSuccess',
      SettingsPresenter.groups(await this.getSettings.execute()),
    )
  }

  @Patch()
  async updateController(@Body(updatePipe) body: UpdateSettingsBody, @ReqUser() actor: AuthUser) {
    const views = await this.updateSettings.execute(body.values, actor.id)
    return ok(
      'SETTINGS_UPDATE_SUCCESS',
      'common.settings.updateSuccess',
      SettingsPresenter.groups(views),
    )
  }

  @Get('integrations')
  async integrationsController() {
    return ok('SETTINGS_INTEGRATIONS_SUCCESS', 'common.settings.integrationsSuccess', {
      items: await this.listIntegrations.execute(),
    })
  }

  @Post('integrations/:key/test')
  async testController(
    @Param('key', keyPipe) key: string,
    @Body(testPipe) body: TestIntegrationBody,
  ) {
    if (key === 'sms' && !body.mobile) throw new MobileRequiredError()
    const result = await this.testIntegration.execute(key, { mobile: body.mobile })
    if (!result.ok) {
      throw new HttpException(
        { code: 'SETTINGS_INTEGRATION_NOT_TESTABLE', message: 'This connection has no test.' },
        HttpStatus.CONFLICT,
      )
    }
    return ok('SETTINGS_INTEGRATION_TEST_SUCCESS', 'common.settings.integrationTestSuccess', result)
  }
}
