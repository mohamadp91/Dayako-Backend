import { Inject, Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common'

import type { ConfigProvider } from '@common/configuration'
import { CONFIG_PROVIDER } from '@common/di'

import type { ISettingsReader, ISettingsStore } from '../../application'
import {
  definitionOf,
  type ISettingsRepository,
  resolveSetting,
  SETTING_DEFINITIONS,
  type SettingDefinition,
  type SettingEntry,
  type SettingView,
} from '../../domain'
import { SETTINGS_REPOSITORY } from '../di/settings.tokens'

const DEFAULT_REFRESH_SECONDS = 30

@Injectable()
export class CachedSettingsStore
  implements ISettingsReader, ISettingsStore, OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(CachedSettingsStore.name)
  private entries = new Map<string, SettingEntry>()
  private timer: NodeJS.Timeout | null = null

  constructor(
    @Inject(SETTINGS_REPOSITORY) private readonly repository: ISettingsRepository,
    @Inject(CONFIG_PROVIDER) private readonly config: ConfigProvider,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.refresh().catch((error) =>
      this.logger.error(`Loading settings failed: ${String(error)}`),
    )
    const seconds = this.refreshSeconds()
    if (seconds <= 0) return
    this.timer = setInterval(
      () =>
        void this.refresh().catch((error) =>
          this.logger.error(`Refreshing settings failed: ${String(error)}`),
        ),
      seconds * 1000,
    )
    this.timer.unref()
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  async refresh(): Promise<void> {
    this.entries = new Map((await this.repository.loadAll()).map((entry) => [entry.key, entry]))
  }

  getNumber(key: string): number {
    const value = this.valueOf(key)
    if (typeof value !== 'number') throw new Error(`Setting ${key} is not a number`)
    return value
  }

  getBoolean(key: string): boolean {
    const value = this.valueOf(key)
    if (typeof value !== 'boolean') throw new Error(`Setting ${key} is not a boolean`)
    return value
  }

  describe(): SettingView[] {
    return SETTING_DEFINITIONS.map((definition) => {
      const entry = this.entries.get(definition.key)
      const resolved = this.resolve(definition)
      const isNumber = definition.type !== 'bool'
      return {
        key: definition.key,
        group: definition.group,
        type: definition.type,
        min: isNumber ? definition.min : null,
        max: isNumber ? definition.max : null,
        decimals: isNumber ? definition.decimals : null,
        default: definition.default,
        override: resolved.source === 'override' ? resolved.value : null,
        effective: resolved.value,
        source: resolved.source,
        public: definition.public,
        updatedAt: resolved.source === 'override' ? (entry?.updatedAt ?? null) : null,
        updatedBy: resolved.source === 'override' ? (entry?.updatedBy ?? null) : null,
      }
    })
  }

  private valueOf(key: string) {
    const definition = definitionOf(key)
    if (!definition) throw new Error(`Unknown setting ${key}`)
    return this.resolve(definition).value
  }

  private resolve(definition: SettingDefinition) {
    return resolveSetting(
      definition,
      this.entries.get(definition.key)?.value,
      definition.envKey ? this.config.getOptional(definition.envKey) : undefined,
    )
  }

  private refreshSeconds(): number {
    const raw = this.config.getOptional('SETTINGS_REFRESH_SECONDS')?.trim()
    if (!raw) return DEFAULT_REFRESH_SECONDS
    const value = Number(raw)
    return Number.isInteger(value) && value >= 0 ? value : DEFAULT_REFRESH_SECONDS
  }
}
