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
import { AdminOnly } from '@common/decorator'
import { ADMIN_THROTTLE } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  CREATE_COUPON,
  DELETE_COUPON,
  GET_COUPON,
  type ICreateCoupon,
  type IDeleteCoupon,
  type IGetCoupon,
  type IListCoupons,
  type IListRedemptions,
  type IUpdateCoupon,
  LIST_COUPONS,
  LIST_REDEMPTIONS,
  UPDATE_COUPON,
} from '../../application'
import {
  type CreateCouponBody,
  CreateCouponSchema,
  IdParamSchema,
  type ListCouponsQuery,
  ListCouponsQuerySchema,
  type PagingQuery,
  PagingQuerySchema,
  type UpdateCouponBody,
  UpdateCouponSchema,
} from '../dto'
import { PromotionsPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listPipe = new ZodValidationPipe(ListCouponsQuerySchema)
const pagingPipe = new ZodValidationPipe(PagingQuerySchema)
const createPipe = new ZodValidationPipe(CreateCouponSchema)
const updatePipe = new ZodValidationPipe(UpdateCouponSchema)

@Controller('admin/promotions/coupons')
@Throttle(ADMIN_THROTTLE)
@AdminOnly()
export default class AdminCouponsController {
  constructor(
    @Inject(LIST_COUPONS) private readonly listCoupons: IListCoupons,
    @Inject(GET_COUPON) private readonly getCoupon: IGetCoupon,
    @Inject(CREATE_COUPON) private readonly createCoupon: ICreateCoupon,
    @Inject(UPDATE_COUPON) private readonly updateCoupon: IUpdateCoupon,
    @Inject(DELETE_COUPON) private readonly deleteCoupon: IDeleteCoupon,
    @Inject(LIST_REDEMPTIONS) private readonly listRedemptions: IListRedemptions,
  ) {}

  @Get()
  async listController(@Query(listPipe) query: ListCouponsQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listCoupons.execute(filter, { page, pageSize })
    return ok('PROMOTIONS_COUPON_LIST_SUCCESS', 'common.promotions.couponListSuccess', {
      items: result.items.map((item) => PromotionsPresenter.coupon(item)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }

  @Post()
  async createController(@Body(createPipe) body: CreateCouponBody) {
    const coupon = await this.createCoupon.execute(body)
    return ok(
      'PROMOTIONS_COUPON_CREATE_SUCCESS',
      'common.promotions.couponCreateSuccess',
      PromotionsPresenter.coupon(coupon),
      { status: HttpStatus.CREATED },
    )
  }

  @Get(':id')
  async getController(@Param('id', idPipe) id: string) {
    const coupon = await this.getCoupon.execute(id)
    return ok(
      'PROMOTIONS_COUPON_SUCCESS',
      'common.promotions.couponSuccess',
      PromotionsPresenter.coupon(coupon),
    )
  }

  @Patch(':id')
  async updateController(
    @Param('id', idPipe) id: string,
    @Body(updatePipe) body: UpdateCouponBody,
  ) {
    const coupon = await this.updateCoupon.execute(id, body)
    return ok(
      'PROMOTIONS_COUPON_UPDATE_SUCCESS',
      'common.promotions.couponUpdateSuccess',
      PromotionsPresenter.coupon(coupon),
    )
  }

  @Delete(':id')
  async deleteController(@Param('id', idPipe) id: string) {
    await this.deleteCoupon.execute(id)
    return ok('PROMOTIONS_COUPON_DELETE_SUCCESS', 'common.promotions.couponDeleteSuccess', {})
  }

  @Get(':id/redemptions')
  async redemptionsController(
    @Param('id', idPipe) id: string,
    @Query(pagingPipe) query: PagingQuery,
  ) {
    const result = await this.listRedemptions.execute(id, query)
    return ok('PROMOTIONS_REDEMPTION_LIST_SUCCESS', 'common.promotions.redemptionListSuccess', {
      items: result.items.map((item) => PromotionsPresenter.redemption(item)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
}
