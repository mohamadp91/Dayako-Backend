import {
  type IBrandRepository,
  type ICategoryRepository,
  type IProductQueryRepository,
  NEWEST_DAYS,
  type ProductCard,
  type ProductFilter,
} from '../../../domain'
import { cursorKeyOf, decodeCursor, encodeCursor } from '../../cursor'
import type { IListProducts, PublicProductQuery } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toCards } from '../../product-detail'

export default class ListProductsUseCase implements IListProducts {
  constructor(
    private readonly products: IProductQueryRepository,
    private readonly categories: ICategoryRepository,
    private readonly brands: IBrandRepository,
    private readonly settings: ICatalogSettings,
  ) {}

  async execute(
    query: PublicProductQuery,
  ): Promise<{ items: ProductCard[]; nextCursor: string | null }> {
    const empty = { items: [], nextCursor: null }
    const sort = query.sort === 'relevance' && query.q === undefined ? 'newest' : query.sort
    const after = query.cursor ? decodeCursor(sort, query.cursor) : null
    const filter: ProductFilter = {
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      inStock: query.inStock,
      discounted: query.discounted,
      label: query.label,
      vehicle:
        query.vehicleModelId && query.year
          ? { modelId: query.vehicleModelId, year: query.year }
          : undefined,
      newestSince: new Date(Date.now() - NEWEST_DAYS * 24 * 60 * 60 * 1000),
      popularMinFavorites: this.settings.popularMinFavorites(),
    }

    if (query.q !== undefined) {
      const search = await this.products.buildSearch(query.q)
      if (!search) return empty
      filter.search = search
    }
    if (query.categorySlug) {
      const category = await this.categories.findBySlug(query.categorySlug)
      if (!category?.isActive) return empty
      const active = await this.categories.list({ activeOnly: true })
      filter.categoryIds = [
        category.id,
        ...active.filter((item) => item.parentId === category.id).map((item) => item.id),
      ]
    }
    if (query.brandSlug) {
      const brand = await this.brands.findBySlug(query.brandSlug)
      if (!brand?.isActive) return empty
      filter.brandId = brand.id
    }
    const load = (fuzzy: boolean) => {
      const search = filter.search && { ...filter.search, fuzzy }
      return this.products.listPublic({ ...filter, search }, sort, {
        after,
        limit: query.pageSize + 1,
      })
    }
    let fuzzy = after?.fuzzy ?? false
    let rows = await load(fuzzy)
    if (rows.length === 0 && filter.search && !after) {
      fuzzy = true
      rows = await load(true)
    }
    const page = rows.slice(0, query.pageSize)
    const last = page[page.length - 1]
    const nextCursor =
      rows.length > query.pageSize && last
        ? encodeCursor(sort, { ...cursorKeyOf(sort, last), ...(fuzzy ? { fuzzy } : {}) })
        : null
    return { items: toCards(page, this.settings), nextCursor }
  }
}
