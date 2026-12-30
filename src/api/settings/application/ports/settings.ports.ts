import type {
  IntegrationKey,
  IntegrationStatus,
  IntegrationTestResult,
  SettingView,
} from '../../domain'

export interface ISettingsReader {
  getNumber(key: string): number
  getBoolean(key: string): boolean
}
export interface ISettingsStore {
  refresh(): Promise<void>
  describe(): SettingView[]
}
export interface IIntegrations {
  list(): IntegrationStatus[]
  test(key: IntegrationKey, input: { mobile?: string }): Promise<IntegrationTestResult>
}
