import { Injectable } from '@nestjs/common'
import { PinoLogger } from 'nestjs-pino'

import type { ILogger, LogMeta } from './logger.interface'

@Injectable()
export class AppLoggerService implements ILogger {
  constructor(private readonly pino: PinoLogger) {}

  debug(message: string, meta?: LogMeta): void {
    this.pino.debug(meta ?? {}, message)
  }
  info(message: string, meta?: LogMeta): void {
    this.pino.info(meta ?? {}, message)
  }
  warn(message: string, meta?: LogMeta): void {
    this.pino.warn(meta ?? {}, message)
  }
  error(message: string, meta?: LogMeta): void {
    this.pino.error(meta ?? {}, message)
  }
}
