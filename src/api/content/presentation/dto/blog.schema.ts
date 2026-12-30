import { z } from 'zod'

import { POST_STATUSES } from '@api/content/domain'
import {
  normalizeLetters,
  pageSizeSchema,
  requiredText,
  slugSchema,
  uuidSchema,
} from '@common/validations'

const fieldValue = { error: 'errors.validation.invalidFieldValue' }
const type = { error: 'errors.validation.invalidType' }
const flag = z.boolean(type)
const page = z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1)
const notEmpty = (body: object) => Object.keys(body).length > 0
const longText = (max: number) =>
  z
    .string(type)
    .trim()
    .min(1, 'errors.validation.requiredField')
    .max(max, 'errors.validation.tooBig')
    .transform(normalizeLetters)

export const PostSlugParamSchema = slugSchema(160)
const categoryShape = {
  slug: slugSchema(80),
  name: requiredText(80),
  position: z.number(type).int().min(0).max(9999),
  isActive: flag,
}
export const CreatePostCategorySchema = z
  .object(categoryShape)
  .partial({ position: true, isActive: true })
  .strict()
export type CreatePostCategoryBody = z.output<typeof CreatePostCategorySchema>
const { slug: _categorySlug, ...updatableCategory } = categoryShape
export const UpdatePostCategorySchema = z
  .object(updatableCategory)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdatePostCategoryBody = z.output<typeof UpdatePostCategorySchema>

const postShape = {
  slug: slugSchema(160),
  title: requiredText(200),
  excerpt: requiredText(300).nullable(),
  body: longText(100_000),
  metaDescription: requiredText(300).nullable(),
  coverImageKey: z.string(type).min(1).max(200).nullable(),
  categoryId: uuidSchema.nullable(),
}
export const CreatePostSchema = z
  .object(postShape)
  .partial({ excerpt: true, metaDescription: true, coverImageKey: true, categoryId: true })
  .strict()
export type CreatePostBody = z.output<typeof CreatePostSchema>
const { slug: _postSlug, ...updatablePost } = postShape
export const UpdatePostSchema = z
  .object(updatablePost)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdatePostBody = z.output<typeof UpdatePostSchema>
export const PublicPostsQuerySchema = z
  .object({ page, pageSize: pageSizeSchema, category: slugSchema(80).optional() })
  .strict()
export type PublicPostsQuery = z.output<typeof PublicPostsQuerySchema>
export const ListPostsQuerySchema = z
  .object({
    page,
    pageSize: pageSizeSchema,
    status: z.enum(POST_STATUSES, fieldValue).optional(),
    categoryId: uuidSchema.optional(),
    q: z.string().trim().max(60).optional(),
  })
  .strict()
export type ListPostsQuery = z.output<typeof ListPostsQuerySchema>
