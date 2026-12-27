import { Controller, Get, Inject } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { PUBLIC_READ_THROTTLE } from '@common/security'

import { type IListActiveDiscounts, LIST_ACTIVE_DISCOUNTS } from '../../application'
import { PromotionsPresenter } from '../presenters'

@Controller('promotions')
@Throttle(PUBLIC_READ_THROTTLE)
export default class PromotionsController {
  constructor(@Inject(LIST_ACTIVE_DISCOUNTS) private readonly listActive: IListActiveDiscounts) {}

  @Get('discounts/active')
  @Public()
  async activeController() {
    const items = await this.listActive.execute()
    return ok('PROMOTIONS_ACTIVE_DISCOUNTS_SUCCESS', 'common.promotions.activeDiscountsSuccess', {
      items: items.map((item) => PromotionsPresenter.activeDiscount(item)),
    })
  }
}
