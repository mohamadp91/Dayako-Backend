import { randomUUID } from 'node:crypto'

import {
  type IRequestRepository,
  MAX_REPLIES,
  RequestNotFoundError,
  TooManyRepliesError,
} from '../../../domain'
import type { IAddStaffReply } from '../../interfaces'
import type { IProductCatalog } from '../../ports'
import { loadDetail, type RequestDetail } from '../../request-detail'
export default class AddStaffReplyUseCase implements IAddStaffReply {
  constructor(
    private readonly requests: IRequestRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(
    id: string,
    actorId: string,
    command: { body: string; internal: boolean },
  ): Promise<RequestDetail> {
    const request = await this.requests.findById(id)
    if (!request) throw new RequestNotFoundError()
    if ((await this.requests.countReplies(id)) >= MAX_REPLIES) throw new TooManyRepliesError()
    const now = new Date()
    if (!command.internal) request.onStaffReply(now)
    await this.requests.addReply(
      {
        id: randomUUID(),
        requestId: id,
        authorId: actorId,
        authorRole: 'staff',
        body: command.body,
        internal: command.internal,
        createdAt: now,
      },
      request,
    )
    const view = await this.requests.getView(id)
    if (!view) throw new RequestNotFoundError()
    return loadDetail(view, this.catalog, true)
  }
}
