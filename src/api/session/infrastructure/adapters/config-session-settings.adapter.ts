import { Inject, Injectable } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { ISessionSettings, SessionSettings } from '../../application'

const DEFAULT_TEMPLATE = 'کد ورود شما: {code}'

function integer(raw: string | undefined, fallback: number, min: number): number {
  const value = Number(raw)
  return raw !== undefined && Number.isInteger(value) && value >= min ? value : fallback
}

@Injectable()
export class ConfigSessionSettings implements ISessionSettings {
  constructor(@Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider) {}

  get(): SessionSettings {
    const read = (key: string) => this.config.getOptional(key)
    const template = read('OTP_SMS_TEMPLATE')
    return {
      otpTtlSeconds: integer(read('OTP_TTL_SECONDS'), 120, 30),
      otpMaxAttempts: integer(read('OTP_MAX_ATTEMPTS'), 5, 1),
      otpResendCooldownSeconds: integer(read('OTP_RESEND_COOLDOWN_SECONDS'), 60, 0),
      otpHourlyLimit: integer(read('OTP_HOURLY_LIMIT'), 5, 1),
      otpSmsTemplate: template?.includes('{code}') ? template : DEFAULT_TEMPLATE,
      accessTokenTtlSeconds: integer(read('ACCESS_TOKEN_TTL_SECONDS'), 900, 60),
      refreshTokenTtlSeconds: integer(read('REFRESH_TOKEN_TTL_SECONDS'), 2_592_000, 3600),
      refreshReuseGraceSeconds: integer(read('REFRESH_REUSE_GRACE_SECONDS'), 10, 0),
    }
  }
}
