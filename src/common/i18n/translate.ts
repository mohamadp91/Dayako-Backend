import type { I18nService } from 'nestjs-i18n'

export type Translate = (key: string, args?: Record<string, unknown>) => string

export function createTranslator(i18n: I18nService, lang: string): Translate {
  return (key, args) => i18n.translate(key, { lang, args })
}
