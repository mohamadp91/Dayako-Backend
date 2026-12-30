import { type IRequestRepository, RequestNotFoundError } from '../../../domain'
import type { ICancelMyRequest } from '../../interfaces'
import type { IProductCatalog } from '../../ports'
import { loadDetail, type RequestDetail } from '../../request-detail'
export default class CancelMyRequestUseCase implements ICancelMyRequest {
  constructor(
    private readonly requests: IRequestRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(userId: string, id: string): Promise<RequestDetail> {
    const request = await this.requests.findById(id)
    if (!request || request.userId !== userId) throw new RequestNotFoundError()
    request.cancel(new Date())
    await this.requests.save(request)
    const view = await this.requests.getView(id)
    if (!view) throw new RequestNotFoundError()
    return loadDetail(view, this.catalog, false)
  }
}
