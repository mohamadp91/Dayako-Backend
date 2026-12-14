import type { CookieSerializeOptions } from '@fastify/cookie'

export interface SuccessCookie {
  name: string
  value: string
  options?: CookieSerializeOptions
}

export interface SuccessMessage {
  message: string
  options?: { lang?: string; args?: Record<string, unknown> }
}

export interface SuccessResponseInput<T> {
  messageObj: SuccessMessage
  code: string
  data: T
  status?: number // default 200
  meta?: Record<string, unknown>
  headers?: Record<string, string>
  cookies?: SuccessCookie[]
}

export class SuccessResponse<T = unknown> {
  readonly status: number

  constructor(readonly input: SuccessResponseInput<T>) {
    this.status = input.status ?? 200
  }
}

export const ok = <T>(
  code: string,
  messageKey: string,
  data: T,
  extra: Partial<Omit<SuccessResponseInput<T>, 'code' | 'messageObj' | 'data'>> = {},
): SuccessResponse<T> =>
  new SuccessResponse({ code, messageObj: { message: messageKey }, data, ...extra })
