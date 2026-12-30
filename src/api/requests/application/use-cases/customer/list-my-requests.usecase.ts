import type { IRequestRepository, Paged, RequestSummary } from '../../../domain'
import type { IListMyRequests } from '../../interfaces'
export default class ListMyRequestsUseCase implements IListMyRequests {
  constructor(private readonly requests: IRequestRepository) {}
  execute(
    userId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<RequestSummary>> {
    return this.requests.listForUser(userId, paging)
  }
}
