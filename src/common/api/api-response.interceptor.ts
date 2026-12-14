import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { I18nContext, I18nService } from 'nestjs-i18n'
import { map, type Observable } from 'rxjs'

import { createTranslator } from '@common/i18n'

import { SuccessResponse } from './success-response'
import { rememberSuccessStatus } from './success-status'

export class ApiResponseInterceptor implements NestInterceptor {
  constructor(
    private readonly i18n: I18nService,
    private readonly fallbackLang: string,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle()

    return next.handle().pipe(
      map((result: unknown) => {
        if (!(result instanceof SuccessResponse)) return result

        const http = context.switchToHttp()
        const request = http.getRequest<FastifyRequest>()
        const reply = http.getResponse<FastifyReply>()
        const { messageObj, code, data, meta, headers, cookies } = result.input

        for (const [name, value] of Object.entries(headers ?? {})) reply.header(name, value)
        for (const cookie of cookies ?? [])
          reply.setCookie(cookie.name, cookie.value, cookie.options)
        rememberSuccessStatus(request, result.status)

        const lang =
          messageObj.options?.lang ?? I18nContext.current(context)?.lang ?? this.fallbackLang
        return {
          message: createTranslator(this.i18n, lang)(messageObj.message, messageObj.options?.args),
          code,
          timestamp: new Date().toISOString(),
          path: request.url.split('?')[0],
          data,
          ...(meta ? { meta } : {}),
        }
      }),
    )
  }
}
