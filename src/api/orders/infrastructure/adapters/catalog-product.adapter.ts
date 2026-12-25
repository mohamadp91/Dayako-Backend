import { Inject, Injectable } from '@nestjs/common'

import {
  type ILookupProducts,
  type IReleaseStock,
  type IReserveStock,
  LOOKUP_PRODUCTS,
  RELEASE_STOCK,
  RESERVE_STOCK,
} from '@api/catalog/application'

import type { IProductCatalog } from '../../application'
import type { OrderProduct } from '../../domain'

@Injectable()
export class CatalogProductAdapter implements IProductCatalog {
  constructor(
    @Inject(LOOKUP_PRODUCTS) private readonly lookupProducts: ILookupProducts,
    @Inject(RESERVE_STOCK) private readonly reserveStock: IReserveStock,
    @Inject(RELEASE_STOCK) private readonly releaseStock: IReleaseStock,
  ) {}
  lookup(ids: string[]): Promise<OrderProduct[]> {
    return this.lookupProducts.execute(ids)
  }
  reserve(orderId: string, items: { productId: string; quantity: number }[]) {
    return this.reserveStock.execute(orderId, items)
  }
  release(orderId: string) {
    return this.releaseStock.execute(orderId)
  }
}
