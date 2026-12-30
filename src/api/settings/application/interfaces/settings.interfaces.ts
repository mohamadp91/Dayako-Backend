import type {
  IntegrationKey,
  IntegrationStatus,
  IntegrationTestResult,
  SettingValue,
  SettingView,
} from '../../domain'

export interface IGetSettings {
  execute(): Promise<SettingView[]>
}
export interface IUpdateSettings {
  execute(values: Record<string, SettingValue | null>, actorId: string): Promise<SettingView[]>
}
export interface IGetPublicSettings {
  execute(): Promise<Record<string, SettingValue>>
}
export interface IListIntegrations {
  execute(): Promise<IntegrationStatus[]>
}
export interface ITestIntegration {
  execute(key: string, input: { mobile?: string }): Promise<IntegrationTestResult>
}
export type { IntegrationKey }
