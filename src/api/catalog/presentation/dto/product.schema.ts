import { z } from 'zod'

import {
  MANUAL_LABELS,
  MAX_PRICE,
  MAX_STOCK,
  MAX_VEHICLE_YEAR,
  MIN_VEHICLE_YEAR,
  PRODUCT_LABELS,
  PRODUCT_SORTS,
  PRODUCT_STATUSES,
  SEARCH_SORTS,
} from '@api/catalog/domain'
import {
  cursorSchema,
  normalizeLetters,
  pageSizeSchema,
  requiredText,
  slugSchema,
  uuidSchema,
} from '@common/validations'

const fieldValue = { error: 'errors.validation.invalidFieldValue' }
const type = { error: 'errors.validation.invalidType' }
const integer = (min: number, max: number) =>
  z
    .number(type)
    .int('errors.validation.invalidType')
    .min(min, 'errors.validation.tooSmall')
    .max(max, 'errors.validation.tooBig')
const price = integer(1, MAX_PRICE)
const year = integer(MIN_VEHICLE_YEAR, MAX_VEHICLE_YEAR)
const flag = z.boolean(type)
const idList = z
  .array(uuidSchema, type)
  .min(1, 'errors.validation.tooSmall')
  .max(200, 'errors.validation.tooBig')
const notEmpty = (body: object) => Object.keys(body).length > 0
const queryInt = (min: number, max: number) =>
  z.coerce.number(type).int('errors.validation.invalidType').min(min).max(max)
const queryFlag = z.stringbool(fieldValue)

const sku = z
  .string({ error: 'errors.validation.requiredField' })
  .trim()
  .max(64, 'errors.validation.tooBig')
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'errors.validation.invalidFormat')
const description = z
  .string(type)
  .trim()
  .min(1, 'errors.validation.requiredField')
  .max(5000, 'errors.validation.tooBig')
  .transform(normalizeLetters)
const spec = z.object({ name: requiredText(80), value: requiredText(200) }).strict()
const fitment = z.object({ vehicleModelId: uuidSchema, yearFrom: year, yearTo: year }).strict()

const productShape = {
  slug: slugSchema(160),
  sku,
  partNumber: requiredText(64).nullable(),
  name: requiredText(200),
  description: description.nullable(),
  categoryId: uuidSchema,
  brandId: uuidSchema.nullable(),
  price,
  compareAtPrice: price.nullable(),
  isUniversal: flag,
  specs: z.array(spec, type).max(40, 'errors.validation.tooBig'),
  fitments: z.array(fitment, type).max(100, 'errors.validation.tooBig'),
  labels: z.array(z.enum(MANUAL_LABELS, fieldValue), type).max(2, 'errors.validation.tooBig'),
}

export const CreateProductSchema = z
  .object({ ...productShape, stock: integer(0, MAX_STOCK) })
  .partial({
    partNumber: true,
    description: true,
    brandId: true,
    compareAtPrice: true,
    isUniversal: true,
    specs: true,
    fitments: true,
    labels: true,
    stock: true,
  })
  .strict()
export type CreateProductBody = z.output<typeof CreateProductSchema>
export const UpdateProductSchema = z
  .object(productShape)
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateProductBody = z.output<typeof UpdateProductSchema>
export const ProductSlugParamSchema = slugSchema(160)

const listShape = {
  category: slugSchema(120).optional(),
  brand: slugSchema(120).optional(),
  minPrice: queryInt(0, MAX_PRICE).optional(),
  maxPrice: queryInt(0, MAX_PRICE).optional(),
  inStock: queryFlag.optional(),
  discounted: queryFlag.optional(),
  label: z.enum(PRODUCT_LABELS, fieldValue).optional(),
  vehicleModelId: uuidSchema.optional(),
  year: queryInt(MIN_VEHICLE_YEAR, MAX_VEHICLE_YEAR).optional(),
  cursor: cursorSchema,
  pageSize: pageSizeSchema,
}

interface ListChecked {
  vehicleModelId?: string
  year?: number
  minPrice?: number
  maxPrice?: number
}

const withListChecks = <S extends z.ZodType<ListChecked, unknown>>(schema: S): S =>
  schema
    .refine((query) => (query.vehicleModelId === undefined) === (query.year === undefined), {
      message: 'errors.validation.invalidInput',
      path: ['vehicleModelId'],
    })
    .refine(
      (query) =>
        query.minPrice === undefined ||
        query.maxPrice === undefined ||
        query.minPrice <= query.maxPrice,
      { message: 'errors.validation.invalidInput', path: ['minPrice'] },
    ) as S

export const ListProductsQuerySchema = withListChecks(
  z.object({ ...listShape, sort: z.enum(PRODUCT_SORTS, fieldValue).default('newest') }).strict(),
)
export type ListProductsQuery = z.output<typeof ListProductsQuerySchema>

export const ListAdminProductsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1),
    pageSize: pageSizeSchema,
    q: z.string().trim().max(60, 'errors.validation.tooBig').optional(),
    status: z.enum(PRODUCT_STATUSES, fieldValue).optional(),
    categoryId: uuidSchema.optional(),
    brandId: uuidSchema.optional(),
    inStock: queryFlag.optional(),
  })
  .strict()
export type ListAdminProductsQuery = z.output<typeof ListAdminProductsQuerySchema>

export const BulkPriceSchema = z
  .object({
    productIds: idList,
    change: z.discriminatedUnion(
      'mode',
      [
        z.object({ mode: z.literal('percent'), value: integer(-90, 500) }).strict(),
        z.object({ mode: z.literal('amount'), value: integer(-MAX_PRICE, MAX_PRICE) }).strict(),
      ],
      fieldValue,
    ),
  })
  .strict()
export type BulkPriceBody = z.output<typeof BulkPriceSchema>
export const BulkLabelSchema = z
  .object({
    productIds: idList,
    label: z.enum(MANUAL_LABELS, fieldValue),
    action: z.enum(['add', 'remove'], fieldValue),
  })
  .strict()
export type BulkLabelBody = z.output<typeof BulkLabelSchema>
export const StockSchema = z.discriminatedUnion(
  'mode',
  [
    z.object({ mode: z.literal('set'), quantity: integer(0, MAX_STOCK) }).strict(),
    z
      .object({
        mode: z.literal('adjust'),
        quantity: integer(-MAX_STOCK, MAX_STOCK).refine(
          (value) => value !== 0,
          'errors.validation.invalidInput',
        ),
      })
      .strict(),
  ],
  fieldValue,
)
export type StockBody = z.output<typeof StockSchema>

const searchText = z
  .string({ error: 'errors.validation.requiredField' })
  .trim()
  .min(2, 'errors.validation.tooSmall')
  .max(60, 'errors.validation.tooBig')

export const SearchQuerySchema = withListChecks(
  z
    .object({
      ...listShape,
      q: searchText,
      sort: z.enum(SEARCH_SORTS, fieldValue).default('relevance'),
    })
    .strict(),
)
export type SearchQuery = z.output<typeof SearchQuerySchema>

export const SuggestQuerySchema = z.object({ q: searchText }).strict()
export type SuggestQuery = z.output<typeof SuggestQuerySchema>

export const AddFavoriteSchema = z.object({ productId: uuidSchema }).strict()
export type AddFavoriteBody = z.output<typeof AddFavoriteSchema>

export const ListFavoritesQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1, 'errors.validation.invalidPageSize').default(1),
    pageSize: pageSizeSchema,
  })
  .strict()
export type ListFavoritesQuery = z.output<typeof ListFavoritesQuerySchema>

const vehicleTitle = requiredText(60)
export const AddVehicleSchema = z
  .object({ vehicleModelId: uuidSchema, year, title: vehicleTitle.nullable() })
  .partial({ title: true })
  .strict()
export type AddVehicleBody = z.output<typeof AddVehicleSchema>

export const UpdateVehicleSchema = z
  .object({ year, title: vehicleTitle.nullable() })
  .partial()
  .strict()
  .refine(notEmpty, 'errors.validation.invalidInput')
export type UpdateVehicleBody = z.output<typeof UpdateVehicleSchema>
