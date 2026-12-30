import type { SettingView } from '../../../domain'
import type { IGetSettings } from '../../interfaces'
import type { ISettingsStore } from '../../ports'
export default class GetSettingsUseCase implements IGetSettings {
  constructor(private readonly store: ISettingsStore) {}
  async execute(): Promise<SettingView[]> {
    return this.store.describe()
  }
}
