import { Inject, Injectable } from '@nestjs/common'

import {
  FIND_PUBLIC_PRODUCT,
  type IFindPublicProduct,
  type ILookupProducts,
  LOOKUP_PRODUCTS,
} from '@api/catalog/application'

import type { IProductDirectory } from '../../application'
import type { ProductBrief, ProductRef } from '../../domain'

@Injectable()
export class CatalogProductDirectoryAdapter implements IProductDirectory {
  constructor(
    @Inject(FIND_PUBLIC_PRODUCT) private readonly findProduct: IFindPublicProduct,
    @Inject(LOOKUP_PRODUCTS) private readonly lookupProducts: ILookupProducts,
  ) {}
  findPublicBySlug(slug: string): Promise<ProductRef | null> {
    return this.findProduct.execute(slug)
  }
  async lookup(ids: string[]): Promise<ProductBrief[]> {
    return (await this.lookupProducts.execute(ids)).map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      imageKey: product.imageKey,
    }))
  }
}
