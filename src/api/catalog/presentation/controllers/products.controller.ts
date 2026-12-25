import { Controller, Get, Inject, Param, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { PUBLIC_READ_THROTTLE } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  GET_PRODUCT,
  type IGetProduct,
  type IListProducts,
  type IListRelatedProducts,
  LIST_PRODUCTS,
  LIST_RELATED_PRODUCTS,
} from '../../application'
import { type ListProductsQuery, ListProductsQuerySchema, ProductSlugParamSchema } from '../dto'
import { ProductPresenter } from '../presenters'

const queryPipe = new ZodValidationPipe(ListProductsQuerySchema)
const slugPipe = new ZodValidationPipe(ProductSlugParamSchema)

@Controller('products')
@Throttle(PUBLIC_READ_THROTTLE)
export default class ProductsController {
  constructor(
    @Inject(LIST_PRODUCTS) private readonly listProducts: IListProducts,
    @Inject(GET_PRODUCT) private readonly getProduct: IGetProduct,
    @Inject(LIST_RELATED_PRODUCTS) private readonly listRelated: IListRelatedProducts,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)

  @Get()
  @Public()
  async listController(@Query(queryPipe) query: ListProductsQuery) {
    const { category, brand, vehicleModelId, ...rest } = query
    const page = await this.listProducts.execute({
      ...rest,
      categorySlug: category,
      brandSlug: brand,
      vehicleModelId,
    })
    return ok('CATALOG_PRODUCT_LIST_SUCCESS', 'common.catalog.productListSuccess', {
      items: page.items.map((item) => ProductPresenter.card(item, this.imageUrl)),
      nextCursor: page.nextCursor,
    })
  }

  @Get(':slug')
  @Public()
  async getController(@Param('slug', slugPipe) slug: string) {
    const detail = await this.getProduct.execute(slug)
    return ok(
      'CATALOG_PRODUCT_SUCCESS',
      'common.catalog.productSuccess',
      ProductPresenter.detail(detail, this.imageUrl),
    )
  }

  @Get(':slug/related')
  @Public()
  async relatedController(@Param('slug', slugPipe) slug: string) {
    const items = await this.listRelated.execute(slug)
    return ok('CATALOG_PRODUCT_RELATED_SUCCESS', 'common.catalog.productRelatedSuccess', {
      items: items.map((item) => ProductPresenter.card(item, this.imageUrl)),
    })
  }
}
