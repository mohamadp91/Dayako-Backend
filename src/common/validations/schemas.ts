import { z } from 'zod'

import { normalizeDigits, normalizeLetters } from './normalize'

export const requiredOrType = (issue: { input?: unknown }): string =>
  issue.input === undefined ? 'errors.validation.requiredField' : 'errors.validation.invalidType'

export const uuidSchema = z.uuid({ error: 'errors.validation.invalidId' })

export const requiredText = (max: number) =>
  z
    .string({ error: requiredOrType })
    .trim()
    .min(1, 'errors.validation.requiredField')
    .max(max, 'errors.validation.tooBig')
    .transform(normalizeLetters)

const SLUG_CHARS = 'a-z0-9\\u0621-\\u064A\\u067E\\u0686\\u0698\\u06A9\\u06AF\\u06CC'
const SLUG = new RegExp(`^[${SLUG_CHARS}]+(?:-[${SLUG_CHARS}]+)*$`)

export const slugSchema = (max: number) =>
  z
    .string({ error: requiredOrType })
    .max(max, 'errors.validation.tooBig')
    .regex(SLUG, 'errors.validation.invalidFormat')

export const pageSizeSchema = z.coerce
  .number({ error: 'errors.validation.invalidPageSize' })
  .int('errors.validation.invalidPageSize')
  .min(1, 'errors.validation.invalidPageSize')
  .max(100, 'errors.validation.invalidPageSize')
  .default(20)

export const cursorSchema = z.string().min(1).max(512, 'errors.validation.invalidCursor').optional()

export const dateSchema = z.iso
  .datetime({ error: 'errors.validation.invalidFormat' })
  .transform((value) => new Date(value))

export function normalizeMobile(value: string): string {
  const digits = normalizeDigits(value).replace(/[\s-]/g, '')
  const match = /^(?:\+?98|0)?(9\d{9})$/.exec(digits)
  return match?.[1] ? `0${match[1]}` : digits
}

export const isIranianMobile = (value: string): boolean => /^09\d{9}$/.test(value)

export const mobileSchema = z
  .string({ error: requiredOrType })
  .max(20, 'errors.validation.invalidMobile')
  .transform(normalizeMobile)
  .refine(isIranianMobile, 'errors.validation.invalidMobile')
