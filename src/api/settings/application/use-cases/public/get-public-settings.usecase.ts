import type { SettingValue } from '../../../domain'
import type { IGetPublicSettings } from '../../interfaces'
import type { ISettingsStore } from '../../ports'
export default class GetPublicSettingsUseCase implements IGetPublicSettings {
  constructor(private readonly store: ISettingsStore) {}
  async execute(): Promise<Record<string, SettingValue>> {
    const values: Record<string, SettingValue> = {}
    for (const view of this.store.describe()) if (view.public) values[view.key] = view.effective
    return values
  }
}
