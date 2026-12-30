import { type IRequestRepository, RequestNotFoundError } from '../../../domain'
import type { IGetRequest } from '../../interfaces'
import type { IProductCatalog } from '../../ports'
import { loadDetail, type RequestDetail } from '../../request-detail'
export default class GetRequestUseCase implements IGetRequest {
  constructor(
    private readonly requests: IRequestRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(id: string): Promise<RequestDetail> {
    const view = await this.requests.getView(id)
    if (!view) throw new RequestNotFoundError()
    return loadDetail(view, this.catalog, true)
  }
}
