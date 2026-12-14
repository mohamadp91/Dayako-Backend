export interface LogMeta {
  module?: string
  operation?: string
  event?: string
  userId?: string
  requestId?: string
  resourceId?: string
  durationMs?: number
  err?: unknown
  data?: Record<string, unknown>
}

export interface ILogger {
  debug(message: string, meta?: LogMeta): void
  info(message: string, meta?: LogMeta): void
  warn(message: string, meta?: LogMeta): void
  error(message: string, meta?: LogMeta): void
}
