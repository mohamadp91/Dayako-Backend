import { readFileSync } from 'node:fs'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import type { ConfigProvider } from './config.provider'
import { SECRET_KEYS } from './secrets'

const SECRETS_DIR = '/run/secrets'

@Injectable()
export class NestConfigProvider implements ConfigProvider {
  private readonly secretCache = new Map<string, string | undefined>()

  constructor(private readonly config: ConfigService) {}

  get(key: string): string {
    const value = this.getOptional(key)
    if (value === undefined) throw new Error(`Missing configuration key ${key}`)
    return value
  }

  getOptional(key: string): string | undefined {
    if (SECRET_KEYS.has(key) && this.config.get<string>('NODE_ENV') === 'production') {
      return this.readSecretFile(key) ?? this.fromEnv(key)
    }
    return this.fromEnv(key)
  }

  getNumber(key: string): number {
    const value = Number(this.get(key))
    if (!Number.isFinite(value)) throw new Error(`Configuration key ${key} is not a number`)
    return value
  }

  private fromEnv(key: string): string | undefined {
    const value = this.config.get<string>(key)
    return value === undefined || value === '' ? undefined : value
  }

  private readSecretFile(key: string): string | undefined {
    if (!this.secretCache.has(key)) {
      try {
        this.secretCache.set(key, readFileSync(`${SECRETS_DIR}/${key}`, 'utf8').trim() || undefined)
      } catch {
        this.secretCache.set(key, undefined)
      }
    }
    return this.secretCache.get(key)
  }
}
