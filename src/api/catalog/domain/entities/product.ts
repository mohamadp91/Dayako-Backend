import { randomUUID } from 'node:crypto'

import { InvalidPriceError, InvalidYearRangeError } from '../errors'
import {
  MAX_PRICE,
  MAX_STOCK,
  type ManualLabel,
  type ProductFitment,
  type ProductProps,
  type ProductSpec,
} from '../value-objects'

export interface ProductInput {
  slug: string
  sku: string
  partNumber?: string | null
  name: string
  description?: string | null
  categoryId: string
  brandId?: string | null
  price: number
  compareAtPrice?: number | null
  stock?: number
  isUniversal?: boolean
  specs?: ProductSpec[]
  fitments?: ProductFitment[]
  labels?: ManualLabel[]
}

export type ProductPatch = Partial<Omit<ProductInput, 'stock'>>

function assertPrice(price: number, compareAtPrice: number | null): void {
  const valid =
    Number.isInteger(price) &&
    price >= 1 &&
    price <= MAX_PRICE &&
    (compareAtPrice === null || (Number.isInteger(compareAtPrice) && compareAtPrice > price))
  if (!valid) throw new InvalidPriceError()
}

function assertFitments(fitments: ProductFitment[]): void {
  if (fitments.some((fitment) => fitment.yearTo < fitment.yearFrom))
    throw new InvalidYearRangeError()
}

export class Product {
  private constructor(
    private readonly props: ProductProps,
    private specList: ProductSpec[],
    private fitmentList: ProductFitment[],
    private labelList: ManualLabel[],
  ) {}

  static create(input: ProductInput, now: Date = new Date()): Product {
    const compareAtPrice = input.compareAtPrice ?? null
    assertPrice(input.price, compareAtPrice)
    const fitments = input.fitments ?? []
    assertFitments(fitments)
    const stock = input.stock ?? 0
    if (!Number.isInteger(stock) || stock < 0 || stock > MAX_STOCK) throw new InvalidPriceError()
    return new Product(
      {
        id: randomUUID(),
        slug: input.slug,
        sku: input.sku,
        partNumber: input.partNumber ?? null,
        name: input.name,
        description: input.description ?? null,
        categoryId: input.categoryId,
        brandId: input.brandId ?? null,
        price: input.price,
        compareAtPrice,
        stock,
        isUniversal: input.isUniversal ?? false,
        status: 'draft',
        publishedAt: null,
        favoriteCount: 0,
        autoBestSeller: false,
        createdAt: now,
        updatedAt: now,
      },
      input.specs ?? [],
      fitments,
      [...new Set(input.labels ?? [])],
    )
  }

  static restore(
    props: ProductProps,
    specs: ProductSpec[],
    fitments: ProductFitment[],
    labels: ManualLabel[],
  ): Product {
    return new Product({ ...props }, specs, fitments, labels)
  }

  toProps(): ProductProps {
    return { ...this.props }
  }
  get id(): string {
    return this.props.id
  }
  get specs(): ProductSpec[] {
    return [...this.specList]
  }
  get fitments(): ProductFitment[] {
    return [...this.fitmentList]
  }
  get labels(): ManualLabel[] {
    return [...this.labelList]
  }

  update(patch: ProductPatch, now: Date): void {
    const { specs, fitments, labels, ...fields } = patch
    const price = fields.price ?? this.props.price
    const compareAtPrice =
      fields.compareAtPrice !== undefined ? fields.compareAtPrice : this.props.compareAtPrice
    assertPrice(price, compareAtPrice)
    if (fitments) assertFitments(fitments)
    Object.assign(this.props, fields, { compareAtPrice, updatedAt: now })
    if (specs) this.specList = specs
    if (fitments) this.fitmentList = fitments
    if (labels) this.labelList = [...new Set(labels)]
  }

  publish(now: Date): void {
    this.props.status = 'published'
    this.props.publishedAt ??= now
    this.props.updatedAt = now
  }

  hide(now: Date): void {
    this.props.status = 'hidden'
    this.props.updatedAt = now
  }
}
