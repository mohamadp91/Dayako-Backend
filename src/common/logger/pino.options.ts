import type { IncomingMessage } from 'node:http'
import type { Options } from 'pino-http'

import { resolveRequestId } from './request-id'

export const PINO_REDACT = {
  paths: [
    'req.headers.authorization',
    'req.headers.cookie',
    'res.headers["set-cookie"]',
    '*.password',
    '*.token',
    '*.refreshToken',
    '*.secret',
    '*.otp',
    '*.keyHash',
  ],
  censor: '[redacted]',
}

export function buildPinoOptions(input: {
  level: string
  appName?: string
  pretty: boolean
}): Options {
  return {
    level: input.level,
    base: input.appName ? { app: input.appName } : {},
    redact: PINO_REDACT,
    genReqId: (req: IncomingMessage) => resolveRequestId(req.headers['x-request-id']),
    autoLogging: { ignore: (req: IncomingMessage) => req.url?.startsWith('/health') === true },
    customLogLevel: (_req, res, err) => {
      if (err || res.statusCode >= 500) return 'error'
      return res.statusCode >= 400 ? 'warn' : 'info'
    },
    serializers: {
      req: (req: { id: unknown; method: string; url: string }) => ({
        id: req.id,
        method: req.method,
        url: req.url.split('?')[0],
      }),
      res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
    },
    transport: input.pretty ? { target: 'pino-pretty', options: { singleLine: true } } : undefined,
  }
}
