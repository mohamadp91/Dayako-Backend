import { z } from 'zod'

import { mobileSchema, normalizeDigits } from '@common/validations'

const code = z
  .string({ error: 'errors.validation.requiredField' })
  .transform(normalizeDigits)
  .pipe(z.string().regex(/^\d{6}$/, 'errors.validation.invalidFormat'))

export const RequestOtpSchema = z.object({ mobile: mobileSchema }).strict()
export type RequestOtpBody = z.output<typeof RequestOtpSchema>

export const VerifyOtpSchema = z.object({ mobile: mobileSchema, code }).strict()
export type VerifyOtpBody = z.output<typeof VerifyOtpSchema>
