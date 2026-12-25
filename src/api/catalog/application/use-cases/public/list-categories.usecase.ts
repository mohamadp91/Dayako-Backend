import type { Category, ICategoryRepository, ListFilter } from '../../../domain'
import type { IListCategories } from '../../interfaces'

export default class ListCategoriesUseCase implements IListCategories {
  constructor(private readonly categories: ICategoryRepository) {}

  async execute(filter: ListFilter): Promise<Category[]> {
    const items = await this.categories.list(filter)
    if (!filter.activeOnly) return items
    const ids = new Set(items.map((item) => item.id))
    return items.filter((item) => item.parentId === null || ids.has(item.parentId))
  }
}
