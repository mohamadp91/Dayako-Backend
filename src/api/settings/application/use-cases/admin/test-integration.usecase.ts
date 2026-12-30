import {
  INTEGRATION_KEYS,
  type IntegrationKey,
  IntegrationNotFoundError,
  IntegrationNotTestableError,
  type IntegrationTestResult,
} from '../../../domain'
import type { ITestIntegration } from '../../interfaces'
import type { IIntegrations } from '../../ports'
export default class TestIntegrationUseCase implements ITestIntegration {
  constructor(private readonly integrations: IIntegrations) {}
  async execute(key: string, input: { mobile?: string }): Promise<IntegrationTestResult> {
    const known = INTEGRATION_KEYS.find((candidate) => candidate === key)
    if (!known) throw new IntegrationNotFoundError()
    const status = this.integrations.list().find((item) => item.key === known)
    if (!status?.testable) throw new IntegrationNotTestableError()
    return this.integrations.test(known as IntegrationKey, input)
  }
}
