import { type IRequestRepository, RequestNotFoundError, type StaffStatus } from '../../../domain'
import type { IChangeRequestStatus } from '../../interfaces'
import type { IProductCatalog } from '../../ports'
import { loadDetail, type RequestDetail } from '../../request-detail'
export default class ChangeRequestStatusUseCase implements IChangeRequestStatus {
  constructor(
    private readonly requests: IRequestRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(id: string, status: StaffStatus): Promise<RequestDetail> {
    const request = await this.requests.findById(id)
    if (!request) throw new RequestNotFoundError()
    request.setStatus(status, new Date())
    await this.requests.save(request)
    const view = await this.requests.getView(id)
    if (!view) throw new RequestNotFoundError()
    return loadDetail(view, this.catalog, true)
  }
}
