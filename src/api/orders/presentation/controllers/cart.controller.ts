import { Body, Controller, Delete, Get, Inject, Param, Patch, Post } from '@nestjs/common'

import { ok } from '@common/api'
import { Authenticated, ReqUser } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import type { AuthUser } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  ADD_CART_ITEM,
  CLEAR_CART,
  GET_CART,
  type IAddCartItem,
  type IClearCart,
  type IGetCart,
  type IPreviewCoupon,
  type IRemoveCartItem,
  type ISetCartItem,
  PREVIEW_COUPON,
  REMOVE_CART_ITEM,
  SET_CART_ITEM,
} from '../../application'
import {
  type AddCartItemBody,
  AddCartItemSchema,
  IdParamSchema,
  type PreviewCouponBody,
  PreviewCouponSchema,
  type SetCartItemBody,
  SetCartItemSchema,
} from '../dto'
import { OrdersPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const addPipe = new ZodValidationPipe(AddCartItemSchema)
const setPipe = new ZodValidationPipe(SetCartItemSchema)
const previewPipe = new ZodValidationPipe(PreviewCouponSchema)
@Controller('cart')
export default class CartController {
  constructor(
    @Inject(GET_CART) private readonly getCart: IGetCart,
    @Inject(ADD_CART_ITEM) private readonly addItem: IAddCartItem,
    @Inject(SET_CART_ITEM) private readonly setItem: ISetCartItem,
    @Inject(REMOVE_CART_ITEM) private readonly removeItem: IRemoveCartItem,
    @Inject(CLEAR_CART) private readonly clearCart: IClearCart,
    @Inject(PREVIEW_COUPON) private readonly previewCoupon: IPreviewCoupon,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string) => this.storage.publicUrl(key)
  @Post('coupon/preview') @Authenticated() async previewController(
    @Body(previewPipe) body: PreviewCouponBody,
    @ReqUser() actor: AuthUser,
  ) {
    const preview = await this.previewCoupon.execute(actor.id, body.code)
    return ok('ORDERS_COUPON_PREVIEW_SUCCESS', 'common.orders.couponPreviewSuccess', preview)
  }
  @Get() @Authenticated() async getController(@ReqUser() actor: AuthUser) {
    return ok(
      'ORDERS_CART_SUCCESS',
      'common.orders.cartSuccess',
      OrdersPresenter.cart(await this.getCart.execute(actor.id), this.imageUrl),
    )
  }
  @Post('items') @Authenticated() async addController(
    @Body(addPipe) body: AddCartItemBody,
    @ReqUser() actor: AuthUser,
  ) {
    const cart = await this.addItem.execute(actor.id, body.productId, body.quantity ?? 1)
    return ok(
      'ORDERS_CART_ITEM_ADD_SUCCESS',
      'common.orders.cartItemAddSuccess',
      OrdersPresenter.cart(cart, this.imageUrl),
    )
  }
  @Patch('items/:productId') @Authenticated() async setController(
    @Param('productId', idPipe) id: string,
    @Body(setPipe) body: SetCartItemBody,
    @ReqUser() actor: AuthUser,
  ) {
    const cart = await this.setItem.execute(actor.id, id, body.quantity)
    return ok(
      'ORDERS_CART_ITEM_SET_SUCCESS',
      'common.orders.cartItemSetSuccess',
      OrdersPresenter.cart(cart, this.imageUrl),
    )
  }
  @Delete('items/:productId') @Authenticated() async removeController(
    @Param('productId', idPipe) id: string,
    @ReqUser() actor: AuthUser,
  ) {
    const cart = await this.removeItem.execute(actor.id, id)
    return ok(
      'ORDERS_CART_ITEM_REMOVE_SUCCESS',
      'common.orders.cartItemRemoveSuccess',
      OrdersPresenter.cart(cart, this.imageUrl),
    )
  }
  @Delete() @Authenticated() async clearController(@ReqUser() actor: AuthUser) {
    await this.clearCart.execute(actor.id)
    return ok('ORDERS_CART_CLEAR_SUCCESS', 'common.orders.cartClearSuccess', {})
  }
}
