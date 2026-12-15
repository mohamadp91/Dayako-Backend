import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'
import { isIranianMobile, normalizeMobile } from '@common/validations'

import type { IUsersSettings } from '../../application'

@Injectable()
export class ConfigUsersSettings implements IUsersSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}

  adminBootstrapMobile(): string | undefined {
    const raw = this.config.getOptional('ADMIN_BOOTSTRAP_MOBILE')
    if (!raw) return undefined
    const mobile = normalizeMobile(raw)
    return isIranianMobile(mobile) ? mobile : undefined
  }
}
