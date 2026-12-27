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
import { AdminOnly, ReqUser } from '@common/decorator'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  CANCEL_DISCOUNT,
  CREATE_DISCOUNT,
  DELETE_DISCOUNT,
  GET_DISCOUNT,
  type ICancelDiscount,
  type ICreateDiscount,
  type IDeleteDiscount,
  type IGetDiscount,
  type IListDiscounts,
  type IUpdateDiscount,
  LIST_DISCOUNTS,
  UPDATE_DISCOUNT,
} from '../../application'
import {
  type CreateDiscountBody,
  CreateDiscountSchema,
  IdParamSchema,
  type ListDiscountsQuery,
  ListDiscountsQuerySchema,
  type UpdateDiscountBody,
  UpdateDiscountSchema,
} from '../dto'
import { PromotionsPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listPipe = new ZodValidationPipe(ListDiscountsQuerySchema)
const createPipe = new ZodValidationPipe(CreateDiscountSchema)
const updatePipe = new ZodValidationPipe(UpdateDiscountSchema)

@Controller('admin/promotions/discounts')
@Throttle(ADMIN_THROTTLE)
@AdminOnly()
export default class AdminDiscountsController {
  constructor(
    @Inject(LIST_DISCOUNTS) private readonly listDiscounts: IListDiscounts,
    @Inject(GET_DISCOUNT) private readonly getDiscount: IGetDiscount,
    @Inject(CREATE_DISCOUNT) private readonly createDiscount: ICreateDiscount,
    @Inject(UPDATE_DISCOUNT) private readonly updateDiscount: IUpdateDiscount,
    @Inject(CANCEL_DISCOUNT) private readonly cancelDiscount: ICancelDiscount,
    @Inject(DELETE_DISCOUNT) private readonly deleteDiscount: IDeleteDiscount,
  ) {}

  @Get()
  async listController(@Query(listPipe) query: ListDiscountsQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listDiscounts.execute(filter, { page, pageSize })
    return ok('PROMOTIONS_DISCOUNT_LIST_SUCCESS', 'common.promotions.discountListSuccess', {
      items: result.items.map((item) => PromotionsPresenter.discount(item)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }

  @Post()
  async createController(@Body(createPipe) body: CreateDiscountBody, @ReqUser() actor: AuthUser) {
    const discount = await this.createDiscount.execute({ ...body, createdBy: actor.id })
    return ok(
      'PROMOTIONS_DISCOUNT_CREATE_SUCCESS',
      'common.promotions.discountCreateSuccess',
      PromotionsPresenter.discount(discount),
      { status: HttpStatus.CREATED },
    )
  }

  @Get(':id')
  async getController(@Param('id', idPipe) id: string) {
    const discount = await this.getDiscount.execute(id)
    return ok(
      'PROMOTIONS_DISCOUNT_SUCCESS',
      'common.promotions.discountSuccess',
      PromotionsPresenter.discount(discount),
    )
  }

  @Patch(':id')
  async updateController(
    @Param('id', idPipe) id: string,
    @Body(updatePipe) body: UpdateDiscountBody,
  ) {
    const discount = await this.updateDiscount.execute(id, body)
    return ok(
      'PROMOTIONS_DISCOUNT_UPDATE_SUCCESS',
      'common.promotions.discountUpdateSuccess',
      PromotionsPresenter.discount(discount),
    )
  }

  @Post(':id/cancel')
  async cancelController(@Param('id', idPipe) id: string) {
    const discount = await this.cancelDiscount.execute(id)
    return ok(
      'PROMOTIONS_DISCOUNT_CANCEL_SUCCESS',
      'common.promotions.discountCancelSuccess',
      PromotionsPresenter.discount(discount),
    )
  }

  @Delete(':id')
  async deleteController(@Param('id', idPipe) id: string) {
    await this.deleteDiscount.execute(id)
    return ok('PROMOTIONS_DISCOUNT_DELETE_SUCCESS', 'common.promotions.discountDeleteSuccess', {})
  }
}
