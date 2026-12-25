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
} from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { AdminOnly, Staff } from '@common/decorator'
import { ADMIN_THROTTLE } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  CREATE_COURIER,
  DELETE_COURIER,
  type ICreateCourier,
  type IDeleteCourier,
  type IListCouriers,
  type IUpdateCourier,
  LIST_COURIERS,
  UPDATE_COURIER,
} from '../../application'
import {
  type CreateCourierBody,
  CreateCourierSchema,
  IdParamSchema,
  type UpdateCourierBody,
  UpdateCourierSchema,
} from '../dto'
import { ShippingPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const createPipe = new ZodValidationPipe(CreateCourierSchema)
const updatePipe = new ZodValidationPipe(UpdateCourierSchema)

@Controller('admin/shipping/couriers')
@Throttle(ADMIN_THROTTLE)
export default class AdminCouriersController {
  constructor(
    @Inject(LIST_COURIERS) private readonly listCouriers: IListCouriers,
    @Inject(CREATE_COURIER) private readonly createCourier: ICreateCourier,
    @Inject(UPDATE_COURIER) private readonly updateCourier: IUpdateCourier,
    @Inject(DELETE_COURIER) private readonly deleteCourier: IDeleteCourier,
  ) {}
  @Get()
  @Staff('warehouse', 'support')
  async listController() {
    const items = await this.listCouriers.execute({ activeOnly: false })
    return ok('SHIPPING_COURIER_LIST_SUCCESS', 'common.shipping.courierListSuccess', {
      items: items.map(ShippingPresenter.courier),
    })
  }
  @Post()
  @AdminOnly()
  async createController(@Body(createPipe) body: CreateCourierBody) {
    const courier = await this.createCourier.execute(body)
    return ok(
      'SHIPPING_COURIER_CREATE_SUCCESS',
      'common.shipping.courierCreateSuccess',
      ShippingPresenter.courier(courier),
      { status: HttpStatus.CREATED },
    )
  }
  @Patch(':id')
  @AdminOnly()
  async updateController(
    @Param('id', idPipe) id: string,
    @Body(updatePipe) body: UpdateCourierBody,
  ) {
    const courier = await this.updateCourier.execute(id, body)
    return ok(
      'SHIPPING_COURIER_UPDATE_SUCCESS',
      'common.shipping.courierUpdateSuccess',
      ShippingPresenter.courier(courier),
    )
  }
  @Delete(':id')
  @AdminOnly()
  async deleteController(@Param('id', idPipe) id: string) {
    await this.deleteCourier.execute(id)
    return ok('SHIPPING_COURIER_DELETE_SUCCESS', 'common.shipping.courierDeleteSuccess', {})
  }
}
