import { Controller, Get, Inject, Param, Post, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Authenticated, Public, ReqUser } from '@common/decorator'
import { type AuthUser, PUBLIC_READ_THROTTLE } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  COMPLETE_PAYMENT,
  type ICompletePayment,
  type IStartPayment,
  START_PAYMENT,
} from '../../application'
import { type CallbackQuery, CallbackQuerySchema, IdParamSchema, isCancelled } from '../dto'

const idPipe = new ZodValidationPipe(IdParamSchema),
  callbackPipe = new ZodValidationPipe(CallbackQuerySchema)
@Controller()
export default class PaymentsController {
  constructor(
    @Inject(START_PAYMENT) private readonly startPayment: IStartPayment,
    @Inject(COMPLETE_PAYMENT) private readonly completePayment: ICompletePayment,
  ) {}
  @Post('orders/:id/pay')
  @Authenticated()
  async payController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    const result = await this.startPayment.execute(actor.id, id)
    return ok('PAYMENTS_PAY_START_SUCCESS', 'common.payments.payStartSuccess', {
      transactionId: result.transactionId,
      redirectUrl: result.redirectUrl,
    })
  }
  @Get('payments/callback')
  @Public()
  @Throttle(PUBLIC_READ_THROTTLE)
  async callbackController(@Query(callbackPipe) query: CallbackQuery) {
    const result = await this.completePayment.execute({
      authority: query.authority,
      cancelled: isCancelled(query.status),
    })
    return ok('PAYMENTS_CALLBACK_SUCCESS', 'common.payments.callbackSuccess', {
      status: result.kind,
      orderId: result.orderId,
      orderCode: result.orderCode,
    })
  }
}
