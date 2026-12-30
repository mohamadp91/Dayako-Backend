import { Body, Controller, HttpStatus, Inject, Post } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { ZodValidationPipe } from '@common/validations'

import { type ISubmitMessage, SUBMIT_MESSAGE } from '../../application'
import { type SubmitMessageBody, SubmitMessageSchema } from '../dto'

const submitPipe = new ZodValidationPipe(SubmitMessageSchema)
const LIMIT = Number(process.env.CONTACT_THROTTLE_LIMIT) || 5
const TEN_MINUTES = 10 * 60 * 1000
@Controller('contact')
export default class ContactController {
  constructor(@Inject(SUBMIT_MESSAGE) private readonly submit: ISubmitMessage) {}
  @Post()
  @Public()
  @Throttle({ default: { limit: LIMIT, ttl: TEN_MINUTES } })
  async submitController(@Body(submitPipe) body: SubmitMessageBody) {
    if (!body.website)
      await this.submit.execute({
        name: body.name,
        mobile: body.mobile ?? null,
        email: body.email ?? null,
        topic: body.topic ?? 'general',
        orderCode: body.orderCode ?? null,
        message: body.message,
      })
    return ok(
      'CONTENT_CONTACT_SUCCESS',
      'common.content.contactSuccess',
      {},
      { status: HttpStatus.CREATED },
    )
  }
}
