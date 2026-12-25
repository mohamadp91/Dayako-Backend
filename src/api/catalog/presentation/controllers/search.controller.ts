import { Controller, Get, Inject, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { PUBLIC_READ_THROTTLE } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  type IListProducts,
  type ISuggestProducts,
  LIST_PRODUCTS,
  SUGGEST_PRODUCTS,
} from '../../application'
import { type SearchQuery, SearchQuerySchema, type SuggestQuery, SuggestQuerySchema } from '../dto'
import { CatalogPresenter, ProductPresenter } from '../presenters'

const searchPipe = new ZodValidationPipe(SearchQuerySchema)
const suggestPipe = new ZodValidationPipe(SuggestQuerySchema)

@Controller('search')
@Throttle(PUBLIC_READ_THROTTLE)
export default class SearchController {
  constructor(
    @Inject(LIST_PRODUCTS) private readonly listProducts: IListProducts,
    @Inject(SUGGEST_PRODUCTS) private readonly suggest: ISuggestProducts,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}

  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)

  @Get()
  @Public()
  async searchController(@Query(searchPipe) query: SearchQuery) {
    const { category, brand, ...rest } = query
    const page = await this.listProducts.execute({
      ...rest,
      categorySlug: category,
      brandSlug: brand,
    })
    return ok('CATALOG_SEARCH_SUCCESS', 'common.catalog.searchSuccess', {
      items: page.items.map((item) => ProductPresenter.card(item, this.imageUrl)),
      nextCursor: page.nextCursor,
    })
  }

  @Get('suggest')
  @Public()
  async suggestController(@Query(suggestPipe) query: SuggestQuery) {
    const result = await this.suggest.execute(query.q)
    return ok('CATALOG_SUGGEST_SUCCESS', 'common.catalog.suggestSuccess', {
      products: result.products.map((item) => ({
        slug: item.slug,
        name: item.name,
        price: item.price,
        imageUrl: item.imageKey ? this.imageUrl(item.imageKey) : null,
      })),
      categories: result.categories.map((item) => {
        const { slug, name } = CatalogPresenter.category(item, this.imageUrl)
        return { slug, name }
      }),
      brands: result.brands.map((item) => {
        const { slug, name } = CatalogPresenter.brand(item, this.imageUrl)
        return { slug, name }
      }),
    })
  }
}
