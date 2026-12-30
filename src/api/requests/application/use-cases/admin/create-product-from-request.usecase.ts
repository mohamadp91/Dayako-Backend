import {
  type IRequestRepository,
  type ProductDraft,
  RequestNotFoundError,
  RequestProductExistsError,
} from '../../../domain'
import type { ICreateProductFromRequest } from '../../interfaces'
import type { IProductCatalog } from '../../ports'
import { loadDetail, type RequestDetail } from '../../request-detail'
export default class CreateProductFromRequestUseCase implements ICreateProductFromRequest {
  constructor(
    private readonly requests: IRequestRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(id: string, _actorId: string, draft: ProductDraft): Promise<RequestDetail> {
    const request = await this.requests.findById(id)
    if (!request) throw new RequestNotFoundError()
    if (request.productId) throw new RequestProductExistsError()
    const product = await this.catalog.createDraft(draft)
    request.linkProduct(product.id, new Date())
    await this.requests.save(request)
    const view = await this.requests.getView(id)
    if (!view) throw new RequestNotFoundError()
    return loadDetail(view, this.catalog, true)
  }
}
