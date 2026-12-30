import type { IntegrationStatus } from '../../../domain'
import type { IListIntegrations } from '../../interfaces'
import type { IIntegrations } from '../../ports'
export default class ListIntegrationsUseCase implements IListIntegrations {
  constructor(private readonly integrations: IIntegrations) {}
  async execute(): Promise<IntegrationStatus[]> {
    return this.integrations.list()
  }
}
