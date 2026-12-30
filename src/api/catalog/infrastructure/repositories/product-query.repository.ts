import { Inject, Injectable } from '@nestjs/common'
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  isNotNull,
  isNull,
  like,
  lte,
  ne,
  or,
  type SQL,
  sql,
} from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  type AdminProductFilter,
  type CatalogStats,
  type CursorKey,
  type ExportProductRow,
  type IProductQueryRepository,
  type ManualLabel,
  normalizeSearchText,
  type Paged,
  type ProductFilter,
  type ProductSnapshot,
  type ProductSummary,
  type ProductView,
  type SearchCriteria,
  type SearchSort,
  tokenizeSearch,
} from '../../domain'
import * as schema from '../models'

const p = schema.catalogProducts
const cat = schema.catalogCategories
const br = schema.catalogBrands
const parent = alias(schema.catalogCategories, 'parent_category')
const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&')
const OUTER_ID = sql.raw('"catalog_products"."id"')

const summaryFields = {
  id: p.id,
  slug: p.slug,
  sku: p.sku,
  name: p.name,
  price: p.price,
  compareAtPrice: p.compareAtPrice,
  stock: p.stock,
  isUniversal: p.isUniversal,
  status: p.status,
  publishedAt: p.publishedAt,
  favoriteCount: p.favoriteCount,
  autoBestSeller: p.autoBestSeller,
  categoryId: p.categoryId,
  brandId: p.brandId,
  createdAt: p.createdAt,
  rank: sql<number>`0`.as('rank'),
  imageKey: sql<string | null>`(
    select pi."key" from catalog_product_images pi
    where pi.product_id = ${OUTER_ID}
    order by pi."position" asc, pi.id asc limit 1
  )`.as('image_key'),
}

type SummaryRow = Omit<ProductSummary, 'manualLabels'>

const rankOf = (phrase: string): SQL<number> =>
  sql<number>`(case
    when ${p.searchText} like ${`${escapeLike(phrase)}%`} then 3
    when ${p.searchText} like ${`%${escapeLike(phrase)}%`} then 2
    else 1 end)`

function searchCondition(search: SearchCriteria): SQL {
  const perWord = search.tokens.map((match) => {
    const options: SQL[] = [like(p.searchText, `%${escapeLike(match.token)}%`)]
    if (search.fuzzy && match.token.length >= 4) {
      options.push(sql`${match.token}::text <% ${p.searchText}`)
    }
    if (match.brandIds.length > 0) options.push(inArray(p.brandId, match.brandIds))
    if (match.categoryIds.length > 0) options.push(inArray(p.categoryId, match.categoryIds))
    if (match.modelIds.length > 0) {
      options.push(sql`${p.id} in (
        select pf.product_id from catalog_product_fitments pf
        where pf.vehicle_model_id in (${sql.join(
          match.modelIds.map((id) => sql`${id}::uuid`),
          sql`, `,
        )})
      )`)
    }
    return or(...options) as SQL
  })
  return and(...perWord) as SQL
}

const visible = (): SQL =>
  and(
    eq(p.status, 'published'),
    eq(cat.isActive, true),
    or(isNull(parent.id), eq(parent.isActive, true)),
    or(isNull(br.id), eq(br.isActive, true)),
  ) as SQL

const hasLabel = (label: ManualLabel): SQL => sql`exists (
  select 1 from catalog_product_labels pl
  where pl.product_id = ${OUTER_ID} and pl.label = ${label}
)`

function filterConditions(filter: ProductFilter): SQL[] {
  const conditions: SQL[] = []
  if (filter.search) conditions.push(searchCondition(filter.search))
  if (filter.categoryIds) conditions.push(inArray(p.categoryId, filter.categoryIds))
  if (filter.brandId) conditions.push(eq(p.brandId, filter.brandId))
  if (filter.minPrice !== undefined) conditions.push(gte(p.price, filter.minPrice))
  if (filter.maxPrice !== undefined) conditions.push(lte(p.price, filter.maxPrice))
  if (filter.inStock) conditions.push(gt(p.stock, 0))
  if (filter.discounted)
    conditions.push(and(isNotNull(p.compareAtPrice), gt(p.compareAtPrice, p.price)) as SQL)
  if (filter.label === 'newest') conditions.push(gte(p.publishedAt, filter.newestSince))
  if (filter.label === 'best_seller') {
    conditions.push(or(hasLabel('best_seller'), eq(p.autoBestSeller, true)) as SQL)
  }
  if (filter.label === 'popular') {
    const popular = [hasLabel('popular')]
    if (filter.popularMinFavorites > 0)
      popular.push(gte(p.favoriteCount, filter.popularMinFavorites))
    conditions.push(or(...popular) as SQL)
  }
  if (filter.vehicle) {
    const { modelId, year } = filter.vehicle
    conditions.push(
      or(
        eq(p.isUniversal, true),
        sql`exists (
          select 1 from catalog_product_fitments pf
          where pf.product_id = ${OUTER_ID}
            and pf.vehicle_model_id = ${modelId}
            and ${year}::int between pf.year_from and pf.year_to
        )`,
      ) as SQL,
    )
  }
  return conditions
}

function ordering(sort: SearchSort, rank: SQL<number> | null): SQL[] {
  switch (sort) {
    case 'relevance':
      return [desc(rank ?? sql`0`), desc(p.publishedAt), desc(p.id)]
    case 'price_asc':
      return [asc(p.price), asc(p.id)]
    case 'price_desc':
      return [desc(p.price), desc(p.id)]
    case 'popular':
      return [desc(p.favoriteCount), desc(p.id)]
    default:
      return [desc(p.publishedAt), desc(p.id)]
  }
}

function keyset(sort: SearchSort, after: CursorKey, rank: SQL<number> | null): SQL {
  const id = after.id
  switch (sort) {
    case 'relevance': {
      const [rankValue = '1', ...rest] = String(after.value).split('|')
      return sql`(${rank ?? sql`0`}, ${p.publishedAt}, ${p.id}) < (${rankValue}::int, ${rest.join('|')}::timestamptz, ${id}::uuid)`
    }
    case 'price_asc':
      return sql`(${p.price}, ${p.id}) > (${after.value}::int, ${id}::uuid)`
    case 'price_desc':
      return sql`(${p.price}, ${p.id}) < (${after.value}::int, ${id}::uuid)`
    case 'popular':
      return sql`(${p.favoriteCount}, ${p.id}) < (${after.value}::int, ${id}::uuid)`
    default:
      return sql`(${p.publishedAt}, ${p.id}) < (${after.value}::timestamptz, ${id}::uuid)`
  }
}

@Injectable()
export class ProductQueryRepository implements IProductQueryRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async listPublic(
    filter: ProductFilter,
    requested: SearchSort,
    page: { after: CursorKey | null; limit: number },
  ): Promise<ProductSummary[]> {
    const sort = requested === 'relevance' && !filter.search ? 'newest' : requested
    const rank = sort === 'relevance' && filter.search ? rankOf(filter.search.phrase) : null
    const conditions = [visible(), ...filterConditions(filter)]
    if (page.after) conditions.push(keyset(sort, page.after, rank))
    const rows = await this.db
      .select(rank ? { ...summaryFields, rank: rank.as('rank') } : summaryFields)
      .from(p)
      .innerJoin(cat, eq(cat.id, p.categoryId))
      .leftJoin(parent, eq(parent.id, cat.parentId))
      .leftJoin(br, eq(br.id, p.brandId))
      .where(and(...conditions))
      .orderBy(...ordering(sort, rank))
      .limit(page.limit)
    return this.withLabels(rows)
  }

  async listAdmin(
    filter: AdminProductFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ProductSummary>> {
    const conditions: SQL[] = []
    if (filter.status) conditions.push(eq(p.status, filter.status))
    if (filter.categoryId) conditions.push(eq(p.categoryId, filter.categoryId))
    if (filter.brandId) conditions.push(eq(p.brandId, filter.brandId))
    if (filter.inStock !== undefined)
      conditions.push(filter.inStock ? gt(p.stock, 0) : eq(p.stock, 0))
    if (filter.q) {
      const pattern = `%${escapeLike(filter.q)}%`
      conditions.push(
        or(ilike(p.name, pattern), ilike(p.sku, pattern), ilike(p.partNumber, pattern)) as SQL,
      )
    }
    const where = conditions.length > 0 ? and(...conditions) : undefined
    const [rows, [totals]] = await Promise.all([
      this.db
        .select(summaryFields)
        .from(p)
        .where(where)
        .orderBy(desc(p.createdAt), desc(p.id))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db.select({ total: count() }).from(p).where(where),
    ])
    return {
      items: await this.withLabels(rows),
      total: totals?.total ?? 0,
      page: paging.page,
      pageSize: paging.pageSize,
    }
  }

  async listRelated(
    productId: string,
    categoryId: string,
    limit: number,
  ): Promise<ProductSummary[]> {
    const rows = await this.db
      .select(summaryFields)
      .from(p)
      .innerJoin(cat, eq(cat.id, p.categoryId))
      .leftJoin(parent, eq(parent.id, cat.parentId))
      .leftJoin(br, eq(br.id, p.brandId))
      .where(and(visible(), eq(p.categoryId, categoryId), ne(p.id, productId)))
      .orderBy(desc(p.favoriteCount), desc(p.publishedAt), desc(p.id))
      .limit(limit)
    return this.withLabels(rows)
  }

  async lookup(ids: string[]): Promise<ProductSnapshot[]> {
    if (ids.length === 0) return []
    return this.db
      .select({
        id: p.id,
        slug: p.slug,
        name: p.name,
        sku: p.sku,
        price: p.price,
        stock: p.stock,
        imageKey: summaryFields.imageKey,
      })
      .from(p)
      .innerJoin(cat, eq(cat.id, p.categoryId))
      .leftJoin(parent, eq(parent.id, cat.parentId))
      .leftJoin(br, eq(br.id, p.brandId))
      .where(and(visible(), inArray(p.id, ids)))
  }

  async stats(lowStockAt: number): Promise<CatalogStats> {
    const [byStatus, empty, lowStock] = await Promise.all([
      this.db.select({ status: p.status, n: count() }).from(p).groupBy(p.status),
      this.db
        .select({ n: count() })
        .from(p)
        .where(and(eq(p.status, 'published'), eq(p.stock, 0))),
      this.db
        .select({ id: p.id, slug: p.slug, name: p.name, stock: p.stock })
        .from(p)
        .where(and(eq(p.status, 'published'), gt(p.stock, 0), lte(p.stock, lowStockAt)))
        .orderBy(asc(p.stock), asc(p.name), asc(p.id))
        .limit(10),
    ])
    const counts = { published: 0, draft: 0, hidden: 0 }
    for (const row of byStatus) counts[row.status] = row.n
    return { ...counts, outOfStock: empty[0]?.n ?? 0, lowStock }
  }

  async listForExport(limit: number): Promise<ExportProductRow[]> {
    return this.db
      .select({
        sku: p.sku,
        partNumber: p.partNumber,
        name: p.name,
        categoryName: cat.name,
        brandName: br.name,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        stock: p.stock,
        status: p.status,
        isUniversal: p.isUniversal,
        publishedAt: p.publishedAt,
        createdAt: p.createdAt,
      })
      .from(p)
      .innerJoin(cat, eq(cat.id, p.categoryId))
      .leftJoin(br, eq(br.id, p.brandId))
      .orderBy(asc(p.createdAt), asc(p.id))
      .limit(limit)
  }

  async listFavorites(
    userId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ProductSummary>> {
    const f = schema.catalogFavorites
    const from = () =>
      this.db
        .select(summaryFields)
        .from(f)
        .innerJoin(p, eq(p.id, f.productId))
        .innerJoin(cat, eq(cat.id, p.categoryId))
        .leftJoin(parent, eq(parent.id, cat.parentId))
        .leftJoin(br, eq(br.id, p.brandId))
    const where = and(eq(f.userId, userId), visible())
    const [rows, [totals]] = await Promise.all([
      from()
        .where(where)
        .orderBy(desc(f.createdAt), desc(f.productId))
        .limit(paging.pageSize)
        .offset((paging.page - 1) * paging.pageSize),
      this.db
        .select({ total: count() })
        .from(f)
        .innerJoin(p, eq(p.id, f.productId))
        .innerJoin(cat, eq(cat.id, p.categoryId))
        .leftJoin(parent, eq(parent.id, cat.parentId))
        .leftJoin(br, eq(br.id, p.brandId))
        .where(where),
    ])
    return {
      items: await this.withLabels(rows),
      total: totals?.total ?? 0,
      page: paging.page,
      pageSize: paging.pageSize,
    }
  }

  async buildSearch(query: string): Promise<SearchCriteria | null> {
    const tokens = tokenizeSearch(query)
    if (tokens.length === 0) return null
    const [brands, categories, models] = await Promise.all([
      this.db.select({ id: br.id, name: br.name }).from(br).where(eq(br.isActive, true)),
      this.db
        .select({ id: cat.id, name: cat.name, parentId: cat.parentId })
        .from(cat)
        .where(eq(cat.isActive, true)),
      this.db
        .select({ id: schema.catalogVehicleModels.id, name: schema.catalogVehicleModels.name })
        .from(schema.catalogVehicleModels)
        .innerJoin(br, eq(br.id, schema.catalogVehicleModels.brandId))
        .where(and(eq(schema.catalogVehicleModels.isActive, true), eq(br.isActive, true))),
    ])
    const named = <T extends { name: string }>(items: T[]) =>
      items.map((item) => ({ item, name: normalizeSearchText(item.name) }))
    const brandNames = named(brands)
    const categoryNames = named(categories)
    const modelNames = named(models)
    return {
      phrase: tokens.join(' '),
      fuzzy: false,
      tokens: tokens.map((token) => {
        const matchedCategories = categoryNames
          .filter((entry) => entry.name.includes(token))
          .map((entry) => entry.item.id)
        return {
          token,
          brandIds: brandNames
            .filter((entry) => entry.name.includes(token))
            .map((entry) => entry.item.id),
          categoryIds: [
            ...matchedCategories,
            ...categories
              .filter((item) => item.parentId && matchedCategories.includes(item.parentId))
              .map((item) => item.id),
          ],
          modelIds: modelNames
            .filter((entry) => entry.name.includes(token))
            .map((entry) => entry.item.id),
        }
      }),
    }
  }

  async getView(
    key: { id: string } | { slug: string },
    options: { publicOnly: boolean },
  ): Promise<ProductView | null> {
    const match = 'id' in key ? eq(p.id, key.id) : eq(p.slug, key.slug)
    const [row] = await this.db
      .select({
        product: p,
        categorySlug: cat.slug,
        categoryName: cat.name,
        brandSlug: br.slug,
        brandName: br.name,
      })
      .from(p)
      .innerJoin(cat, eq(cat.id, p.categoryId))
      .leftJoin(parent, eq(parent.id, cat.parentId))
      .leftJoin(br, eq(br.id, p.brandId))
      .where(options.publicOnly ? and(match, visible()) : match)
      .limit(1)
    if (!row) return null
    const id = row.product.id
    const specs = schema.catalogProductSpecs
    const fits = schema.catalogProductFitments
    const models = schema.catalogVehicleModels
    const [images, specRows, fitments, labels] = await Promise.all([
      this.db
        .select({
          id: schema.catalogProductImages.id,
          key: schema.catalogProductImages.key,
          position: schema.catalogProductImages.position,
        })
        .from(schema.catalogProductImages)
        .where(eq(schema.catalogProductImages.productId, id))
        .orderBy(asc(schema.catalogProductImages.position), asc(schema.catalogProductImages.id)),
      this.db
        .select({ name: specs.name, value: specs.value })
        .from(specs)
        .where(eq(specs.productId, id))
        .orderBy(asc(specs.position)),
      this.db
        .select({
          vehicleModelId: fits.vehicleModelId,
          yearFrom: fits.yearFrom,
          yearTo: fits.yearTo,
          modelName: models.name,
          brandName: br.name,
        })
        .from(fits)
        .innerJoin(models, eq(models.id, fits.vehicleModelId))
        .innerJoin(br, eq(br.id, models.brandId))
        .where(eq(fits.productId, id))
        .orderBy(asc(br.name), asc(models.name), asc(fits.yearFrom)),
      this.db
        .select({ label: schema.catalogProductLabels.label })
        .from(schema.catalogProductLabels)
        .where(eq(schema.catalogProductLabels.productId, id)),
    ])
    return {
      product: row.product,
      images,
      specs: specRows,
      fitments,
      manualLabels: labels.map((entry) => entry.label),
      category: { id: row.product.categoryId, slug: row.categorySlug, name: row.categoryName },
      brand:
        row.product.brandId && row.brandSlug && row.brandName
          ? { id: row.product.brandId, slug: row.brandSlug, name: row.brandName }
          : null,
    }
  }

  private async withLabels(rows: SummaryRow[]): Promise<ProductSummary[]> {
    if (rows.length === 0) return []
    const l = schema.catalogProductLabels
    const labels = await this.db
      .select()
      .from(l)
      .where(
        inArray(
          l.productId,
          rows.map((row) => row.id),
        ),
      )
    const byProduct = new Map<string, ManualLabel[]>()
    for (const entry of labels)
      byProduct.set(entry.productId, [...(byProduct.get(entry.productId) ?? []), entry.label])
    return rows.map((row) => ({ ...row, manualLabels: byProduct.get(row.id) ?? [] }))
  }
}
