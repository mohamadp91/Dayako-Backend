import { Body, Controller, Get, HttpStatus, Inject, Param, Post, Query } from '@nestjs/common'

import { ok } from '@common/api'
import { Authenticated, ReqUser } from '@common/decorator'
import type { AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  ADD_MY_REPLY,
  CANCEL_MY_REQUEST,
  GET_MY_REQUEST,
  type IAddMyReply,
  type ICancelMyRequest,
  type IGetMyRequest,
  type IListMyRequests,
  type ISubmitRequest,
  LIST_MY_REQUESTS,
  SUBMIT_REQUEST,
} from '../../application'
import {
  IdParamSchema,
  type PagingQuery,
  PagingQuerySchema,
  type ReplyBody,
  ReplySchema,
  type SubmitRequestBody,
  SubmitRequestSchema,
} from '../dto'
import { RequestsPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const pagingPipe = new ZodValidationPipe(PagingQuerySchema)
const submitPipe = new ZodValidationPipe(SubmitRequestSchema)
const replyPipe = new ZodValidationPipe(ReplySchema)

/** "I could not find this part": a customer asks the shop for it and talks to the team. */
@Controller('me/requests')
export default class MyRequestsController {
  constructor(
    @Inject(SUBMIT_REQUEST) private readonly submit: ISubmitRequest,
    @Inject(LIST_MY_REQUESTS) private readonly listMine: IListMyRequests,
    @Inject(GET_MY_REQUEST) private readonly getMine: IGetMyRequest,
    @Inject(ADD_MY_REPLY) private readonly addReply: IAddMyReply,
    @Inject(CANCEL_MY_REQUEST) private readonly cancel: ICancelMyRequest,
  ) {}

  @Post()
  @Authenticated()
  async submitController(@Body(submitPipe) body: SubmitRequestBody, @ReqUser() actor: AuthUser) {
    const detail = await this.submit.execute(actor.id, body)
    return ok(
      'REQUESTS_SUBMIT_SUCCESS',
      'common.requests.submitSuccess',
      RequestsPresenter.customerDetail(detail),
      { status: HttpStatus.CREATED },
    )
  }

  @Get()
  @Authenticated()
  async listController(@Query(pagingPipe) query: PagingQuery, @ReqUser() actor: AuthUser) {
    const result = await this.listMine.execute(actor.id, query)
    return ok('REQUESTS_LIST_SUCCESS', 'common.requests.listSuccess', {
      items: result.items.map((item) => RequestsPresenter.summary(item)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }

  @Get(':id')
  @Authenticated()
  async getController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    const detail = await this.getMine.execute(actor.id, id)
    return ok(
      'REQUESTS_SUCCESS',
      'common.requests.success',
      RequestsPresenter.customerDetail(detail),
    )
  }

  @Post(':id/replies')
  @Authenticated()
  async replyController(
    @Param('id', idPipe) id: string,
    @Body(replyPipe) body: ReplyBody,
    @ReqUser() actor: AuthUser,
  ) {
    const detail = await this.addReply.execute(actor.id, id, body.body)
    return ok(
      'REQUESTS_REPLY_SUCCESS',
      'common.requests.replySuccess',
      RequestsPresenter.customerDetail(detail),
      { status: HttpStatus.CREATED },
    )
  }

  @Post(':id/cancel')
  @Authenticated()
  async cancelController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    const detail = await this.cancel.execute(actor.id, id)
    return ok(
      'REQUESTS_CANCEL_SUCCESS',
      'REQUESTS_CANCEL_SUCCESS',
      RequestsPresenter.customerDetail(detail),
    )
  }
}
