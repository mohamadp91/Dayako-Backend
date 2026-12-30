import { Inject, Injectable } from '@nestjs/common'

import {
  CREATE_PRODUCT,
  type ICreateProduct,
  type ILookupProducts,
  LOOKUP_PRODUCTS,
} from '@api/catalog/application'

import type { IProductCatalog } from '../../application'
import type { ProductDraft, ProductRef } from '../../domain'
@Injectable()
export class CatalogProductsAdapter implements IProductCatalog {
  constructor(
    @Inject(CREATE_PRODUCT) private readonly createProduct: ICreateProduct,
    @Inject(LOOKUP_PRODUCTS) private readonly lookupProducts: ILookupProducts,
  ) {}
  async createDraft(draft: ProductDraft): Promise<ProductRef> {
    const detail = await this.createProduct.execute({
      slug: draft.slug,
      sku: draft.sku,
      name: draft.name,
      categoryId: draft.categoryId,
      price: draft.price,
      description: draft.description ?? null,
      partNumber: draft.partNumber ?? null,
      brandId: draft.brandId ?? null,
    })
    return { id: detail.product.id, slug: detail.product.slug }
  }
  async visible(ids: string[]): Promise<ProductRef[]> {
    return (await this.lookupProducts.execute(ids)).map((product) => ({
      id: product.id,
      slug: product.slug,
    }))
  }
}
