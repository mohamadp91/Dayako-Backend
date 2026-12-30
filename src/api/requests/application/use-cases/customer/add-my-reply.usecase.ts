import { randomUUID } from 'node:crypto'

import {
  type IRequestRepository,
  MAX_REPLIES,
  RequestClosedError,
  RequestNotFoundError,
  TooManyRepliesError,
} from '../../../domain'
import type { IAddMyReply } from '../../interfaces'
import type { IProductCatalog } from '../../ports'
import { loadDetail, type RequestDetail } from '../../request-detail'
export default class AddMyReplyUseCase implements IAddMyReply {
  constructor(
    private readonly requests: IRequestRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(userId: string, id: string, body: string): Promise<RequestDetail> {
    const request = await this.requests.findById(id)
    if (!request || request.userId !== userId) throw new RequestNotFoundError()
    if (request.isClosed) throw new RequestClosedError()
    if ((await this.requests.countReplies(id)) >= MAX_REPLIES) throw new TooManyRepliesError()
    const now = new Date()
    request.onCustomerReply(now)
    await this.requests.addReply(
      {
        id: randomUUID(),
        requestId: id,
        authorId: userId,
        authorRole: 'customer',
        body,
        internal: false,
        createdAt: now,
      },
      request,
    )
    const view = await this.requests.getView(id)
    if (!view) throw new RequestNotFoundError()
    return loadDetail(view, this.catalog, false)
  }
}
