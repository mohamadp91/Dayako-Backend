import { Body, Controller, ForbiddenException, Get, Module, Post } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import { z } from 'zod'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { ConflictError } from '@common/errors'
import { requiredText, ZodValidationPipe } from '@common/validations'

const itemSchema = z
  .object({
    name: requiredText(10),
    quantity: z.number({ error: 'errors.validation.invalidType' }).int().min(1),
  })
  .strict()
const itemPipe = new ZodValidationPipe(itemSchema)

// Test-only controller: there are no features yet, so this exercises the global pipeline.
@Controller('probe')
@Public()
class ProbeController {
  @Post('items')
  createController(@Body(itemPipe) body: z.output<typeof itemSchema>) {
    return ok('PROBE_CREATED', 'common.health.liveSuccess', body, { status: 201 })
  }

  @Post('actions') // a POST that must answer 200, not Nest's default 201
  actionController() {
    return ok('PROBE_ACTION', 'common.health.liveSuccess', { done: true })
  }

  @Post('cookie')
  cookieController() {
    return ok(
      'PROBE_COOKIE',
      'common.health.liveSuccess',
      {},
      {
        headers: { 'x-probe': 'yes' },
        cookies: [{ name: 'probe', value: '1', options: { httpOnly: true, path: '/' } }],
      },
    )
  }

  @Get('conflict')
  conflictController(): never {
    throw new ConflictError({ code: 'PROBE_CONFLICT' })
  }

  @Get('forbidden')
  forbiddenController(): never {
    throw new ForbiddenException()
  }

  @Get('crash')
  crashController(): never {
    throw new Error('secret internal detail: password=hunter2')
  }

  @Get('limited')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  limitedController() {
    return ok('PROBE_LIMITED', 'common.health.liveSuccess', {})
  }
}

@Module({ controllers: [ProbeController] })
export class FoundationProbeModule {}
