import {
  type Brand,
  type Category,
  type IBrandRepository,
  type ICategoryRepository,
  type IProductQueryRepository,
  NEWEST_DAYS,
  nameMatchesTokens,
  tokenizeSearch,
} from '../../../domain'
import type { ISuggestProducts, SuggestResult } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toCards } from '../../product-detail'

const PRODUCT_LIMIT = 6
const GROUP_LIMIT = 3

export default class SuggestProductsUseCase implements ISuggestProducts {
  constructor(
    private readonly products: IProductQueryRepository,
    private readonly categories: ICategoryRepository,
    private readonly brands: IBrandRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(query: string): Promise<SuggestResult> {
    const tokens = tokenizeSearch(query)
    const search = await this.products.buildSearch(query)
    if (!search || tokens.length === 0) return { products: [], categories: [], brands: [] }
    const filter = {
      newestSince: new Date(Date.now() - NEWEST_DAYS * 24 * 60 * 60 * 1000),
      popularMinFavorites: this.settings.popularMinFavorites(),
    }
    const find = (fuzzy: boolean) =>
      this.products.listPublic({ ...filter, search: { ...search, fuzzy } }, 'relevance', {
        after: null,
        limit: PRODUCT_LIMIT,
      })
    const [exact, categories, brands] = await Promise.all([
      find(false),
      this.categories.list({ activeOnly: true }),
      this.brands.list({ activeOnly: true }),
    ])
    const rows = exact.length > 0 ? exact : await find(true)
    const activeIds = new Set(categories.map((category) => category.id))
    const matchingCategories: Category[] = categories
      .filter((category) => !category.parentId || activeIds.has(category.parentId))
      .filter((category) => nameMatchesTokens(category.toProps().name, tokens))
      .slice(0, GROUP_LIMIT)
    const matchingBrands: Brand[] = brands
      .filter((brand) => nameMatchesTokens(brand.toProps().name, tokens))
      .slice(0, GROUP_LIMIT)
    return {
      products: toCards(rows, this.settings),
      categories: matchingCategories,
      brands: matchingBrands,
    }
  }
}
