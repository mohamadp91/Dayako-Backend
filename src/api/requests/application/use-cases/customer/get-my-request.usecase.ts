import { type IRequestRepository, RequestNotFoundError } from '../../../domain'
import type { IGetMyRequest } from '../../interfaces'
import type { IProductCatalog } from '../../ports'
import { loadDetail, type RequestDetail } from '../../request-detail'
export default class GetMyRequestUseCase implements IGetMyRequest {
  constructor(
    private readonly requests: IRequestRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(userId: string, id: string): Promise<RequestDetail> {
    const view = await this.requests.getView(id)
    if (!view || view.request.userId !== userId) throw new RequestNotFoundError()
    return loadDetail(view, this.catalog, false)
  }
}
