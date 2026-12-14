import { ExecutionContext, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common'
import { ThrottlerGuard, type ThrottlerLimitDetail } from '@nestjs/throttler'

import { APP_LOGGER_SERVICE } from '@common/di'
import type { ILogger } from '@common/logger'

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  @Inject(APP_LOGGER_SERVICE)
  private readonly customLogger!: ILogger

  protected async throwThrottlingException(
    context: ExecutionContext,
    detail: ThrottlerLimitDetail,
  ): Promise<void> {
    const { req } = this.getRequestResponse(context)
    this.customLogger.warn('Rate limit exceeded', {
      module: 'CustomThrottlerGuard',
      operation: 'throttle',
      event: 'throttle.exceeded',
      data: { limit: detail.limit, ttlMs: detail.ttl, url: String(req.url).split('?')[0] },
    })
    throw new HttpException(
      { message: 'errors.tooManyRequests', error: 'TOO_MANY_REQUESTS' },
      HttpStatus.TOO_MANY_REQUESTS,
    )
  }
}
