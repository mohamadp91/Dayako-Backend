import type { IRequestRepository } from '../../../domain'
import type { IGetRequestStats } from '../../interfaces'
export default class GetRequestStatsUseCase implements IGetRequestStats {
  constructor(private readonly requests: IRequestRepository) {}
  async execute(): Promise<{ awaitingStaff: number }> {
    return { awaitingStaff: await this.requests.countAwaitingStaff() }
  }
}
