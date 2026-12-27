import { Body, Controller, Get, Inject, Param, Post, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { ReqUser, Staff } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

const seesCommission = (actor: AuthUser): boolean => actor.role === 'admin'

import {
  CANCEL_ORDER,
  DELIVER_ORDER,
  GET_ADMIN_ORDER,
  type ICancelOrder,
  type IDeliverOrder,
  type IGetAdminOrder,
  type IListAdminOrders,
  type IShipOrder,
  LIST_ADMIN_ORDERS,
  SHIP_ORDER,
} from '../../application'
import {
  type CancelOrderBody,
  CancelOrderSchema,
  IdParamSchema,
  type ListAdminOrdersQuery,
  ListAdminOrdersQuerySchema,
  type ShipOrderBody,
  ShipOrderSchema,
} from '../dto'
import { OrdersPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listPipe = new ZodValidationPipe(ListAdminOrdersQuerySchema)
const shipPipe = new ZodValidationPipe(ShipOrderSchema)
const cancelPipe = new ZodValidationPipe(CancelOrderSchema)
@Controller('admin/orders')
@Throttle(ADMIN_THROTTLE)
export default class AdminOrdersController {
  constructor(
    @Inject(LIST_ADMIN_ORDERS) private readonly listOrders: IListAdminOrders,
    @Inject(GET_ADMIN_ORDER) private readonly getOrder: IGetAdminOrder,
    @Inject(SHIP_ORDER) private readonly shipOrder: IShipOrder,
    @Inject(DELIVER_ORDER) private readonly deliverOrder: IDeliverOrder,
    @Inject(CANCEL_ORDER) private readonly cancelOrder: ICancelOrder,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string) => this.storage.publicUrl(key)
  @Get() @Staff('support', 'warehouse') async listController(
    @Query(listPipe) query: ListAdminOrdersQuery,
  ) {
    const { page, pageSize, ...filter } = query
    const result = await this.listOrders.execute(filter, { page, pageSize })
    return ok('ORDERS_ADMIN_ORDER_LIST_SUCCESS', 'common.orders.orderListSuccess', {
      items: result.items.map((item) => OrdersPresenter.summary(item, this.imageUrl)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
  @Get(':id') @Staff('support', 'warehouse') async getController(
    @Param('id', idPipe) id: string,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'ORDERS_ADMIN_ORDER_SUCCESS',
      'common.orders.orderSuccess',
      OrdersPresenter.adminDetail(await this.getOrder.execute(id), this.imageUrl, {
        showCommission: seesCommission(actor),
      }),
    )
  }
  @Post(':id/ship') @Staff('warehouse', 'support') async shipController(
    @Param('id', idPipe) id: string,
    @Body(shipPipe) body: ShipOrderBody,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'ORDERS_ORDER_SHIP_SUCCESS',
      'common.orders.orderShipSuccess',
      OrdersPresenter.adminDetail(await this.shipOrder.execute(id, actor.id, body), this.imageUrl, {
        showCommission: seesCommission(actor),
      }),
    )
  }
  @Post(':id/deliver') @Staff('warehouse', 'support') async deliverController(
    @Param('id', idPipe) id: string,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'ORDERS_ORDER_DELIVER_SUCCESS',
      'common.orders.orderDeliverSuccess',
      OrdersPresenter.adminDetail(await this.deliverOrder.execute(id, actor.id), this.imageUrl, {
        showCommission: seesCommission(actor),
      }),
    )
  }
  @Post(':id/cancel') @Staff('support') async cancelController(
    @Param('id', idPipe) id: string,
    @Body(cancelPipe) body: CancelOrderBody,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'ORDERS_ORDER_CANCEL_SUCCESS',
      'common.orders.orderCancelSuccess',
      OrdersPresenter.adminDetail(
        await this.cancelOrder.execute(id, actor.id, body.reason),
        this.imageUrl,
        { showCommission: seesCommission(actor) },
      ),
    )
  }
}
