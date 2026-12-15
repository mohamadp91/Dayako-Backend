import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException } from '@nestjs/common'
import { DrizzleQueryError } from 'drizzle-orm'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { I18nContext, I18nService } from 'nestjs-i18n'
import { ZodError } from 'zod'

import { createTranslator, type Translate } from '@common/i18n'
import type { ILogger } from '@common/logger'
import { getAuthUser } from '@common/security'
import { translateZodIssues } from '@common/validations'

import { AppError } from './app-error'
import { mapDatabaseError } from './db-error.mapper'

const STATUS_DEFAULTS: Record<number, { key: string; code: string }> = {
  400: { key: 'errors.badRequest', code: 'BAD_REQUEST' },
  401: { key: 'errors.unauthorized', code: 'UNAUTHORIZED' },
  403: { key: 'errors.forbidden', code: 'FORBIDDEN' },
  404: { key: 'errors.notFound', code: 'NOT_FOUND' },
  409: { key: 'errors.conflict', code: 'CONFLICT' },
  413: { key: 'errors.payloadTooLarge', code: 'PAYLOAD_TOO_LARGE' },
  429: { key: 'errors.tooManyRequests', code: 'TOO_MANY_REQUESTS' },
}
const INTERNAL = { key: 'errors.internalServerError', code: 'INTERNAL_SERVER_ERROR' }
const CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,63}$/

interface ErrorView {
  status: number
  code: string
  message: string
  unexpected: boolean
}

function clientErrorStatus(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'statusCode' in error) {
    const status = error.statusCode
    if (typeof status === 'number' && status >= 400 && status < 500) return status
  }
  return undefined
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly i18n: I18nService,
    private readonly logger: ILogger,
    private readonly fallbackLang: string,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp()
    const request = http.getRequest<FastifyRequest>()
    const reply = http.getResponse<FastifyReply>()
    const lang = I18nContext.current(host)?.lang ?? this.fallbackLang
    const view = this.describe(exception, createTranslator(this.i18n, lang))

    if (view.unexpected || view.status >= 500) {
      this.logger.error('The request failed', {
        module: 'GlobalExceptionFilter',
        operation: 'handle',
        event: 'http.error',
        requestId: request.id,
        userId: getAuthUser(request)?.id,
        err: exception,
      })
    }

    void reply.status(view.status).send({
      message: view.message,
      code: view.code,
      timestamp: new Date().toISOString(),
      path: request.url.split('?')[0],
    })
  }

  private describe(exception: unknown, t: Translate): ErrorView {
    if (exception instanceof AppError) {
      return {
        status: exception.status,
        code: exception.code,
        message: t(exception.message, exception.details),
        unexpected: !exception.isOperational,
      }
    }

    if (exception instanceof ZodError) {
      return {
        status: 400,
        code: 'VALIDATION_ERROR',
        message: translateZodIssues(exception.issues, t).join(', '),
        unexpected: false,
      }
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus()
      const body = exception.getResponse()
      const fields: { message?: unknown; error?: unknown } =
        typeof body === 'object' && body !== null
          ? (body as { message?: unknown; error?: unknown })
          : { message: body }
      const defaults = STATUS_DEFAULTS[status] ?? INTERNAL
      const key =
        typeof fields.message === 'string' && fields.message.startsWith('errors.')
          ? fields.message
          : defaults.key
      const code =
        typeof fields.error === 'string' && CODE_PATTERN.test(fields.error)
          ? fields.error
          : defaults.code
      return { status, code, message: t(key), unexpected: false }
    }

    if (exception instanceof DrizzleQueryError) {
      const mapped = mapDatabaseError(exception)
      if (mapped) {
        return {
          status: mapped.status,
          code: mapped.code,
          message: t(mapped.key, mapped.args),
          unexpected: false,
        }
      }
    }

    const clientStatus = clientErrorStatus(exception) // Fastify parser and body-limit errors
    if (clientStatus !== undefined) {
      const defaults = STATUS_DEFAULTS[clientStatus] ?? STATUS_DEFAULTS[400] ?? INTERNAL
      return {
        status: clientStatus,
        code: defaults.code,
        message: t(defaults.key),
        unexpected: false,
      }
    }

    return { status: 500, code: INTERNAL.code, message: t(INTERNAL.key), unexpected: true }
  }
}
