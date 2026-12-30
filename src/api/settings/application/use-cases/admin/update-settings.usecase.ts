import {
  definitionOf,
  InvalidSettingError,
  type ISettingsRepository,
  normalizeSetting,
  type SettingChange,
  type SettingValue,
  type SettingView,
  UnknownSettingError,
} from '../../../domain'
import type { IUpdateSettings } from '../../interfaces'
import type { ISettingsStore } from '../../ports'

export default class UpdateSettingsUseCase implements IUpdateSettings {
  constructor(
    private readonly settings: ISettingsRepository,
    private readonly store: ISettingsStore,
  ) {}
  async execute(
    values: Record<string, SettingValue | null>,
    actorId: string,
  ): Promise<SettingView[]> {
    const changes: SettingChange[] = []
    for (const [key, value] of Object.entries(values)) {
      const definition = definitionOf(key)
      if (!definition) throw new UnknownSettingError(key)
      if (value === null) {
        changes.push({ key, value: null })
        continue
      }
      const valid = normalizeSetting(definition, value)
      if (valid === null) throw new InvalidSettingError(key)
      changes.push({ key, value: valid })
    }
    await this.settings.saveMany(changes, actorId)
    await this.store.refresh()
    return this.store.describe()
  }
}
