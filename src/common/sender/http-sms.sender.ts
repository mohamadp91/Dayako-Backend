import type { SmsHttpConfig } from '@common/configuration'

import { SmsDeliveryError } from './sms-delivery.error'
import type { ISmsSender } from './sms-sender.interface'

type Placeholder = 'to' | 'text' | 'sender' | 'apiKey'
type Values = Record<Placeholder, string>
type Encode = (value: string) => string

const PLACEHOLDER = /\{(to|text|sender|apiKey)\}/g

const encoders = {
  url: encodeURIComponent,
  form: encodeURIComponent,
  json: (value: string): string => JSON.stringify(value).slice(1, -1),
  header: (value: string): string => value.replace(/[\r\n]+/g, ''),
} satisfies Record<string, Encode>

const fill = (template: string, values: Values, encode: Encode): string =>
  template.replace(PLACEHOLDER, (_match, name: Placeholder) => encode(values[name]))

export class HttpSmsSender implements ISmsSender {
  private readonly pattern: RegExp | undefined

  constructor(
    private readonly options: SmsHttpConfig,
    private readonly readApiKey: () => string | undefined,
    private readonly fetcher: typeof fetch = fetch,
  ) {
    this.pattern = options.successPattern ? new RegExp(options.successPattern) : undefined
    this.assertUsable()
  }

  async send(to: string, text: string): Promise<void> {
    const { method, contentType, timeoutMs } = this.options
    const values: Values = {
      to,
      text,
      sender: this.options.sender ?? '',
      apiKey: this.readApiKey() ?? '',
    }

    const headers: Record<string, string> = {}
    for (const [name, value] of Object.entries(this.options.headers)) {
      headers[name] = fill(value, values, encoders.header)
    }

    const init: RequestInit = { method, headers, signal: AbortSignal.timeout(timeoutMs) }
    if (method !== 'GET' && this.options.body) {
      init.body = fill(
        this.options.body,
        values,
        contentType === 'json' ? encoders.json : encoders.form,
      )
      if (!Object.keys(headers).some((name) => name.toLowerCase() === 'content-type')) {
        headers['content-type'] =
          contentType === 'json'
            ? 'application/json; charset=utf-8'
            : 'application/x-www-form-urlencoded; charset=utf-8'
      }
    }

    let response: Response
    try {
      response = await this.fetcher(fill(this.options.url, values, encoders.url), init)
    } catch (cause) {
      throw new SmsDeliveryError('The SMS gateway could not be reached', { cause })
    }

    const body = await response.text().catch(() => '')
    if (!response.ok) {
      throw new SmsDeliveryError(`The SMS gateway answered with status ${response.status}`)
    }
    if (this.pattern && !this.pattern.test(body)) {
      throw new SmsDeliveryError('The SMS gateway response did not match SMS_HTTP_SUCCESS_PATTERN')
    }
  }

  private assertUsable(): void {
    const templates = [
      this.options.url,
      this.options.body ?? '',
      ...Object.values(this.options.headers),
    ]
    const uses = (name: Placeholder): boolean =>
      templates.some((template) => template.includes(`{${name}}`))

    if (!uses('to') || !uses('text')) {
      throw new Error('SMS_HTTP_URL or SMS_HTTP_BODY must contain both {to} and {text}')
    }
    if (uses('sender') && !this.options.sender) {
      throw new Error('SMS_SENDER_NUMBER is required because the SMS templates use {sender}')
    }
    if (uses('apiKey') && !this.readApiKey()) {
      throw new Error('SMS_API_KEY is required because the SMS templates use {apiKey}')
    }
  }
}
