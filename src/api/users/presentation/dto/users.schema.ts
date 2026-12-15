import { z } from 'zod'

import { STAFF_ROLES, USER_ROLES, USER_STATUSES } from '@api/users/domain'
import {
  mobileSchema,
  normalizeDigits,
  pageSizeSchema,
  requiredText,
  uuidSchema,
} from '@common/validations'

const postalCode = z
  .string({ error: 'errors.validation.invalidType' })
  .transform(normalizeDigits)
  .pipe(z.string().regex(/^\d{10}$/, 'errors.validation.invalidFormat'))

const fieldValue = { error: 'errors.validation.invalidFieldValue' }

export const IdParamSchema = uuidSchema

export const UpdateProfileSchema = z
  .object({ firstName: requiredText(50), lastName: requiredText(50) })
  .strict()
export type UpdateProfileBody = z.output<typeof UpdateProfileSchema>

const addressShape = {
  title: requiredText(30),
  recipientName: requiredText(80),
  recipientMobile: mobileSchema,
  province: requiredText(40),
  city: requiredText(40),
  addressLine: requiredText(300),
  postalCode,
  isDefault: z.boolean({ error: 'errors.validation.invalidType' }).optional(),
}
export const CreateAddressSchema = z.object(addressShape).strict()
export type CreateAddressBody = z.output<typeof CreateAddressSchema>

export const UpdateAddressSchema = z
  .object(addressShape)
  .partial()
  .strict()
  .refine((body) => Object.keys(body).length > 0, 'errors.validation.invalidInput')
export type UpdateAddressBody = z.output<typeof UpdateAddressSchema>

export const ListUsersQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1),
    pageSize: pageSizeSchema,
    q: z.string().trim().max(50, 'errors.validation.tooBig').optional(),
    status: z.enum(USER_STATUSES, fieldValue).optional(),
    role: z.enum(USER_ROLES, fieldValue).optional(),
  })
  .strict()
export type ListUsersQuery = z.output<typeof ListUsersQuerySchema>

export const SetStatusSchema = z.object({ status: z.enum(USER_STATUSES, fieldValue) }).strict()
export const SetRoleSchema = z.object({ role: z.enum(USER_ROLES, fieldValue) }).strict()
export const SetNoteSchema = z
  .object({ note: z.string().max(1000, 'errors.validation.tooBig').nullable() })
  .strict()

export const CreateStaffSchema = z
  .object({
    mobile: mobileSchema,
    role: z.enum(STAFF_ROLES, fieldValue),
    firstName: requiredText(50).optional(),
    lastName: requiredText(50).optional(),
  })
  .strict()
export type CreateStaffBody = z.output<typeof CreateStaffSchema>
