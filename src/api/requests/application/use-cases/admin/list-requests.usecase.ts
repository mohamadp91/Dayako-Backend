import type { IRequestRepository, Paged, RequestFilter, RequestSummary } from '../../../domain'
import type { IListRequests } from '../../interfaces'
export default class ListRequestsUseCase implements IListRequests {
  constructor(private readonly requests: IRequestRepository) {}
  execute(
    filter: RequestFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<RequestSummary>> {
    return this.requests.listAdmin(filter, paging)
  }
}
