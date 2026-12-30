import { Inject, Injectable, Logger } from '@nestjs/common'
import { ModuleRef } from '@nestjs/core'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER, FILE_STORAGE, SMS_SENDER } from '@common/di'
import type { IFileStorage } from '@common/storage'

import type { IIntegrations } from '../../application'
import type { IntegrationKey, IntegrationStatus, IntegrationTestResult } from '../../domain'

@Injectable()
export class IntegrationsAdapter implements IIntegrations {
  private readonly logger = new Logger(IntegrationsAdapter.name)

  constructor(
    @Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
    private readonly moduleRef: ModuleRef,
  ) {}

  list(): IntegrationStatus[] {
    const sms = this.driver('SMS_DRIVER')
    const storage = this.driver('STORAGE_DRIVER')
    const payment = this.driver('PAYMENT_DRIVER')
    const smsKey = this.has('SMS_API_KEY')
    const storageKeys =
      this.has('S3_ENDPOINT') && this.has('S3_ACCESS_KEY_ID') && this.has('S3_SECRET_ACCESS_KEY')
    return [
      {
        key: 'sms',
        driver: sms,
        ready: sms === 'memory' || smsKey,
        testable: true,
        warning: sms === 'memory' ? 'memory_driver' : smsKey ? null : 'missing_credentials',
      },
      {
        key: 'storage',
        driver: storage,
        ready: storage === 'memory' || storageKeys,
        testable: true,
        warning:
          storage === 'memory' ? 'memory_driver' : storageKeys ? null : 'missing_credentials',
      },
      {
        key: 'payment',
        driver: payment,
        ready: payment !== 'memory',
        testable: false,
        warning: payment === 'memory' ? 'memory_driver' : null,
      },
      { key: 'shipping', driver: 'settings', ready: true, testable: false, warning: null },
    ]
  }

  async test(key: IntegrationKey, input: { mobile?: string }): Promise<IntegrationTestResult> {
    try {
      if (key === 'storage') {
        await this.storage.inspect('healthcheck/probe.txt')
        return { ok: true }
      }
      if (key === 'sms' && input.mobile) {
        const sender = this.moduleRef.get<{ send(to: string, text: string): Promise<void> }>(
          SMS_SENDER,
          { strict: false },
        )
        await sender.send(input.mobile, 'Dayako: connection test')
        return { ok: true }
      }
      return { ok: false }
    } catch (error) {
      this.logger.error(`Testing ${key} failed: ${String(error)}`)
      return { ok: false }
    }
  }

  private driver(key: string): string {
    return this.config.getOptional(key)?.trim().toLowerCase() || 'memory'
  }
  private has(key: string): boolean {
    return Boolean(this.config.getOptional(key)?.trim())
  }
}
