import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, eq, gt, inArray, lt, notInArray, or, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  buildSearchText,
  type IProductRepository,
  MAX_PRICE,
  type ManualLabel,
  type PriceChange,
  type PriceUpdate,
  Product,
  type ProductImage,
  type ProductPrice,
} from '../../domain'
import * as schema from '../models'

const p = schema.catalogProducts
const i = schema.catalogProductImages

@Injectable()
export class ProductRepository implements IProductRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async findById(id: string): Promise<Product | null> {
    const [row] = await this.db.select().from(p).where(eq(p.id, id)).limit(1)
    if (!row) return null
    const [specs, fitments, labels] = await Promise.all([
      this.db
        .select()
        .from(schema.catalogProductSpecs)
        .where(eq(schema.catalogProductSpecs.productId, id))
        .orderBy(asc(schema.catalogProductSpecs.position)),
      this.db
        .select()
        .from(schema.catalogProductFitments)
        .where(eq(schema.catalogProductFitments.productId, id))
        .orderBy(asc(schema.catalogProductFitments.id)),
      this.db
        .select()
        .from(schema.catalogProductLabels)
        .where(eq(schema.catalogProductLabels.productId, id)),
    ])
    return Product.restore(
      row,
      specs.map(({ name, value }) => ({ name, value })),
      fitments.map(({ vehicleModelId, yearFrom, yearTo }) => ({
        vehicleModelId,
        yearFrom,
        yearTo,
      })),
      labels.map((entry) => entry.label),
    )
  }

  async save(product: Product): Promise<void> {
    const props = product.toProps()
    const searchText = buildSearchText({
      name: props.name,
      sku: props.sku,
      partNumber: props.partNumber,
      specs: product.specs,
    })
    await this.db.transaction(async (tx) => {
      await tx
        .insert(p)
        .values({ ...props, searchText })
        .onConflictDoUpdate({
          target: p.id,
          set: {
            slug: props.slug,
            sku: props.sku,
            partNumber: props.partNumber,
            name: props.name,
            description: props.description,
            categoryId: props.categoryId,
            brandId: props.brandId,
            price: props.price,
            compareAtPrice: props.compareAtPrice,
            isUniversal: props.isUniversal,
            searchText,
            status: props.status,
            publishedAt: props.publishedAt,
            updatedAt: props.updatedAt,
          },
        })
      const specs = schema.catalogProductSpecs
      await tx.delete(specs).where(eq(specs.productId, props.id))
      if (product.specs.length > 0) {
        await tx
          .insert(specs)
          .values(
            product.specs.map((spec, position) => ({ ...spec, productId: props.id, position })),
          )
      }
      const fitments = schema.catalogProductFitments
      await tx.delete(fitments).where(eq(fitments.productId, props.id))
      if (product.fitments.length > 0) {
        await tx
          .insert(fitments)
          .values(product.fitments.map((fitment) => ({ ...fitment, productId: props.id })))
      }
      const labels = schema.catalogProductLabels
      await tx.delete(labels).where(eq(labels.productId, props.id))
      if (product.labels.length > 0) {
        await tx
          .insert(labels)
          .values(product.labels.map((label) => ({ label, productId: props.id })))
      }
    })
  }

  async delete(id: string): Promise<boolean> {
    const rows = await this.db.delete(p).where(eq(p.id, id)).returning({ id: p.id })
    return rows.length > 0
  }

  async listImages(productId: string): Promise<ProductImage[]> {
    return this.db
      .select()
      .from(i)
      .where(eq(i.productId, productId))
      .orderBy(asc(i.position), asc(i.id))
  }

  async addImage(image: ProductImage): Promise<void> {
    await this.db.insert(i).values(image)
  }

  async removeImage(productId: string, imageId: string): Promise<ProductImage | null> {
    const [row] = await this.db
      .delete(i)
      .where(and(eq(i.id, imageId), eq(i.productId, productId)))
      .returning()
    return row ?? null
  }

  async bulkChangePrice(ids: string[], change: PriceChange): Promise<number | null> {
    if (ids.length === 0) return 0
    return this.db.transaction(async (tx) => {
      const next =
        change.mode === 'percent'
          ? sql`round(${p.price} * (1 + ${change.value}::numeric / 100))::int`
          : sql`(${p.price} + ${change.value}::int)`
      const [invalid] = await tx
        .select({ total: count() })
        .from(p)
        .where(and(inArray(p.id, ids), or(lt(next, 1), gt(next, MAX_PRICE))))
      if ((invalid?.total ?? 0) > 0) return null
      const rows = await tx
        .update(p)
        .set({
          price: next,
          compareAtPrice: sql`case when ${p.compareAtPrice} is not null and ${p.compareAtPrice} <= ${next} then null else ${p.compareAtPrice} end`,
          updatedAt: new Date(),
        })
        .where(inArray(p.id, ids))
        .returning({ id: p.id })
      return rows.length
    })
  }

  async pricesOf(ids: string[]): Promise<ProductPrice[]> {
    if (ids.length === 0) return []
    return this.db
      .select({ id: p.id, price: p.price, compareAtPrice: p.compareAtPrice })
      .from(p)
      .where(inArray(p.id, ids))
  }

  async setPrices(changes: PriceUpdate[]): Promise<string[]> {
    if (changes.length === 0) return []
    return this.db.transaction(async (tx) => {
      const changed: string[] = []
      for (const change of changes) {
        const rows = await tx
          .update(p)
          .set({
            price: change.price,
            compareAtPrice: change.compareAtPrice,
            updatedAt: new Date(),
          })
          .where(and(eq(p.id, change.productId), eq(p.price, change.expectedPrice)))
          .returning({ id: p.id })
        if (rows.length > 0) changed.push(change.productId)
      }
      return changed
    })
  }

  async setAutoBestSellers(ids: string[]): Promise<number> {
    return this.db.transaction(async (tx) => {
      await tx
        .update(p)
        .set({ autoBestSeller: false })
        .where(and(eq(p.autoBestSeller, true), ids.length > 0 ? notInArray(p.id, ids) : undefined))
      if (ids.length === 0) return 0
      const rows = await tx
        .update(p)
        .set({ autoBestSeller: true })
        .where(and(inArray(p.id, ids), eq(p.autoBestSeller, false)))
        .returning({ id: p.id })
      return rows.length
    })
  }

  async bulkChangeLabel(
    ids: string[],
    label: ManualLabel,
    action: 'add' | 'remove',
  ): Promise<number> {
    if (ids.length === 0) return 0
    const labels = schema.catalogProductLabels
    return this.db.transaction(async (tx) => {
      const existing = await tx.select({ id: p.id }).from(p).where(inArray(p.id, ids))
      const found = existing.map((row) => row.id)
      if (found.length === 0) return 0
      if (action === 'add') {
        await tx
          .insert(labels)
          .values(found.map((productId) => ({ productId, label })))
          .onConflictDoNothing()
      } else {
        await tx
          .delete(labels)
          .where(and(inArray(labels.productId, found), eq(labels.label, label)))
      }
      return found.length
    })
  }

  async reindexSearch(
    afterId: string | null,
    limit: number,
  ): Promise<{ processed: number; lastId: string | null }> {
    return this.db.transaction(async (tx) => {
      const rows = await tx
        .select({ id: p.id, name: p.name, sku: p.sku, partNumber: p.partNumber })
        .from(p)
        .where(afterId ? gt(p.id, afterId) : undefined)
        .orderBy(asc(p.id))
        .limit(limit)
      const last = rows[rows.length - 1]
      if (!last) return { processed: 0, lastId: null }

      const specs = schema.catalogProductSpecs
      const specRows = await tx
        .select({ productId: specs.productId, value: specs.value })
        .from(specs)
        .where(
          inArray(
            specs.productId,
            rows.map((row) => row.id),
          ),
        )
      const specsOf = new Map<string, { value: string }[]>()
      for (const spec of specRows) {
        specsOf.set(spec.productId, [...(specsOf.get(spec.productId) ?? []), { value: spec.value }])
      }
      for (const row of rows) {
        const searchText = buildSearchText({ ...row, specs: specsOf.get(row.id) ?? [] })
        await tx.update(p).set({ searchText }).where(eq(p.id, row.id))
      }
      return { processed: rows.length, lastId: last.id }
    })
  }
}
