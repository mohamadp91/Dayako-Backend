import {
  Body,
  Controller,
  Get,
  Headers,
  HttpStatus,
  Inject,
  Param,
  Post,
  Query,
} from '@nestjs/common'

import { ok } from '@common/api'
import { Authenticated, ReqUser } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import type { AuthUser } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  CANCEL_MY_ORDER,
  GET_MY_ORDER,
  type ICancelMyOrder,
  type IGetMyOrder,
  type IListMyOrders,
  type IPlaceOrder,
  LIST_MY_ORDERS,
  PLACE_ORDER,
} from '../../application'
import {
  IdempotencyKeySchema,
  IdParamSchema,
  type ListMyOrdersQuery,
  ListMyOrdersQuerySchema,
  type PlaceOrderBody,
  PlaceOrderSchema,
} from '../dto'
import { OrdersPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const keyPipe = new ZodValidationPipe(IdempotencyKeySchema)
const listPipe = new ZodValidationPipe(ListMyOrdersQuerySchema)
const placePipe = new ZodValidationPipe(PlaceOrderSchema)
@Controller('orders')
export default class OrdersController {
  constructor(
    @Inject(PLACE_ORDER) private readonly placeOrder: IPlaceOrder,
    @Inject(LIST_MY_ORDERS) private readonly listOrders: IListMyOrders,
    @Inject(GET_MY_ORDER) private readonly getOrder: IGetMyOrder,
    @Inject(CANCEL_MY_ORDER) private readonly cancelOrder: ICancelMyOrder,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string) => this.storage.publicUrl(key)
  @Post() @Authenticated() async placeController(
    @Headers('idempotency-key') rawKey: string,
    @Body(placePipe) body: PlaceOrderBody,
    @ReqUser() actor: AuthUser,
  ) {
    const key = keyPipe.transform(rawKey)
    const result = await this.placeOrder.execute(actor.id, {
      idempotencyKey: key,
      addressId: body.addressId,
      paymentMethod: body.paymentMethod,
      note: body.note,
      couponCode: body.couponCode ?? null,
    })
    return ok(
      'ORDERS_ORDER_PLACE_SUCCESS',
      'common.orders.orderPlaceSuccess',
      OrdersPresenter.detail(result.detail, this.imageUrl),
      { status: result.created ? HttpStatus.CREATED : HttpStatus.OK },
    )
  }
  @Get() @Authenticated() async listController(
    @Query(listPipe) query: ListMyOrdersQuery,
    @ReqUser() actor: AuthUser,
  ) {
    const result = await this.listOrders.execute(actor.id, query)
    return ok('ORDERS_ORDER_LIST_SUCCESS', 'common.orders.orderListSuccess', {
      items: result.items.map((item) => OrdersPresenter.summary(item, this.imageUrl)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
  @Get(':id') @Authenticated() async getController(
    @Param('id', idPipe) id: string,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'ORDERS_ORDER_SUCCESS',
      'common.orders.orderSuccess',
      OrdersPresenter.detail(await this.getOrder.execute(actor.id, id), this.imageUrl),
    )
  }
  @Post(':id/cancel') @Authenticated() async cancelController(
    @Param('id', idPipe) id: string,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'ORDERS_ORDER_CANCEL_SUCCESS',
      'common.orders.orderCancelSuccess',
      OrdersPresenter.detail(await this.cancelOrder.execute(actor.id, id), this.imageUrl),
    )
  }
}
