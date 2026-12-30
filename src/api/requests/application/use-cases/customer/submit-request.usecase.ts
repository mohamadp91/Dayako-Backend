import {
  type IRequestRepository,
  MAX_OPEN_REQUESTS,
  PartRequest,
  RequestLimitError,
  RequestNotFoundError,
} from '../../../domain'
import type { ISubmitRequest, SubmitRequestCommand } from '../../interfaces'
import type { IProductCatalog } from '../../ports'
import { loadDetail, type RequestDetail } from '../../request-detail'

export default class SubmitRequestUseCase implements ISubmitRequest {
  constructor(
    private readonly requests: IRequestRepository,
    private readonly catalog: IProductCatalog,
  ) {}

  async execute(userId: string, command: SubmitRequestCommand): Promise<RequestDetail> {
    const request = PartRequest.create({
      userId,
      title: command.title,
      description: command.description,
      partNumber: command.partNumber ?? null,
      vehicle: command.vehicle ?? null,
      quantity: command.quantity ?? 1,
    })

    if ((await this.requests.create(request, MAX_OPEN_REQUESTS)) === 'limit') {
      throw new RequestLimitError()
    }

    const view = await this.requests.getView(request.id)
    if (!view) throw new RequestNotFoundError()
    return loadDetail(view, this.catalog, false)
  }
}
