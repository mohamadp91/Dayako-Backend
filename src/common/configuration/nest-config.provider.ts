import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import type { ConfigProvider } from './config.provider'

@Injectable()
export class NestConfigProvider implements ConfigProvider {
  constructor(private readonly config: ConfigService) {}

  get(key: string): string {
    const value = this.getOptional(key)
    if (value === undefined) throw new Error(`Missing configuration key ${key}`)
    return value
  }

  getOptional(key: string): string | undefined {
    const value = this.config.get<string>(key)
    return value === undefined || value === '' ? undefined : value
  }

  getNumber(key: string): number {
    const value = Number(this.get(key))
    if (!Number.isFinite(value)) throw new Error(`Configuration key ${key} is not a number`)
    return value
  }
}
