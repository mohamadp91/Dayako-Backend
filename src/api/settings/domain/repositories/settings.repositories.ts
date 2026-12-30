import type { SettingChange, SettingEntry } from '../value-objects'

export interface ISettingsRepository {
  loadAll(): Promise<SettingEntry[]>
  saveMany(changes: SettingChange[], actorId: string): Promise<void>
}
