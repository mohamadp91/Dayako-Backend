import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { AdminOnly, ReqUser, Staff } from '@common/decorator'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  ADD_STAFF_REPLY,
  CHANGE_REQUEST_STATUS,
  CREATE_PRODUCT_FROM_REQUEST,
  DELETE_REQUEST,
  GET_REQUEST,
  type IAddStaffReply,
  type IChangeRequestStatus,
  type ICreateProductFromRequest,
  type IDeleteRequest,
  type IGetRequest,
  type IListRequests,
  LIST_REQUESTS,
} from '../../application'
import {
  type ChangeStatusBody,
  ChangeStatusSchema,
  IdParamSchema,
  type ListRequestsQuery,
  ListRequestsQuerySchema,
  type ProductDraftBody,
  ProductDraftSchema,
  type StaffReplyBody,
  StaffReplySchema,
} from '../dto'
import { RequestsPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listPipe = new ZodValidationPipe(ListRequestsQuerySchema)
const replyPipe = new ZodValidationPipe(StaffReplySchema)
const statusPipe = new ZodValidationPipe(ChangeStatusSchema)
const productPipe = new ZodValidationPipe(ProductDraftSchema)

@Controller('admin/requests')
@Throttle(ADMIN_THROTTLE)
export default class AdminRequestsController {
  constructor(
    @Inject(LIST_REQUESTS) private readonly listRequests: IListRequests,
    @Inject(GET_REQUEST) private readonly getRequest: IGetRequest,
    @Inject(ADD_STAFF_REPLY) private readonly addReply: IAddStaffReply,
    @Inject(CHANGE_REQUEST_STATUS) private readonly changeStatus: IChangeRequestStatus,
    @Inject(CREATE_PRODUCT_FROM_REQUEST) private readonly createProduct: ICreateProductFromRequest,
    @Inject(DELETE_REQUEST) private readonly deleteRequest: IDeleteRequest,
  ) {}

  // Support answers customers. An editor reads the request too, to make the product from it.
  @Get()
  @Staff('support', 'editor')
  async listController(@Query(listPipe) query: ListRequestsQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listRequests.execute(filter, { page, pageSize })
    return ok('REQUESTS_ADMIN_LIST_SUCCESS', 'common.requests.adminListSuccess', {
      items: result.items.map((item) => RequestsPresenter.adminSummary(item)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }

  @Get(':id')
  @Staff('support', 'editor')
  async getController(@Param('id', idPipe) id: string) {
    const detail = await this.getRequest.execute(id)
    return ok(
      'REQUESTS_ADMIN_SUCCESS',
      'common.requests.adminSuccess',
      RequestsPresenter.adminDetail(detail),
    )
  }

  @Post(':id/replies')
  @Staff('support')
  async replyController(
    @Param('id', idPipe) id: string,
    @Body(replyPipe) body: StaffReplyBody,
    @ReqUser() actor: AuthUser,
  ) {
    const detail = await this.addReply.execute(id, actor.id, {
      body: body.body,
      internal: body.internal ?? false,
    })
    return ok(
      'REQUESTS_ADMIN_REPLY_SUCCESS',
      'common.requests.adminReplySuccess',
      RequestsPresenter.adminDetail(detail),
      { status: HttpStatus.CREATED },
    )
  }

  @Patch(':id/status')
  @Staff('support')
  async statusController(
    @Param('id', idPipe) id: string,
    @Body(statusPipe) body: ChangeStatusBody,
  ) {
    const detail = await this.changeStatus.execute(id, body.status)
    return ok(
      'REQUESTS_STATUS_SUCCESS',
      'common.requests.statusSuccess',
      RequestsPresenter.adminDetail(detail),
    )
  }

  // Making a product is the catalog editors' job (and the admin's).
  @Post(':id/product')
  @Staff('editor')
  async productController(
    @Param('id', idPipe) id: string,
    @Body(productPipe) body: ProductDraftBody,
    @ReqUser() actor: AuthUser,
  ) {
    const detail = await this.createProduct.execute(id, actor.id, body)
    return ok(
      'REQUESTS_PRODUCT_SUCCESS',
      'common.requests.productSuccess',
      RequestsPresenter.adminDetail(detail),
      { status: HttpStatus.CREATED },
    )
  }

  // Taking a customer's request away for good (spam, a request to delete their data) is the admin's.
  @Delete(':id')
  @AdminOnly()
  async deleteController(@Param('id', idPipe) id: string) {
    await this.deleteRequest.execute(id)
    return ok('REQUESTS_DELETE_SUCCESS', 'common.requests.deleteSuccess', {})
  }
}
