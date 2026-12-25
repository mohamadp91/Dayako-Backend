import { type Category, CategoryNotFoundError, type ICategoryRepository } from '../../../domain'
import type { IGetCategory } from '../../interfaces'

export default class GetCategoryUseCase implements IGetCategory {
  constructor(private readonly categories: ICategoryRepository) {}

  async execute(slug: string): Promise<{ category: Category; children: Category[] }> {
    const category = await this.categories.findBySlug(slug)
    if (!category?.isActive) throw new CategoryNotFoundError()
    if (category.parentId) {
      const parent = await this.categories.findById(category.parentId)
      if (!parent?.isActive) throw new CategoryNotFoundError()
    }
    const active = await this.categories.list({ activeOnly: true })
    return { category, children: active.filter((item) => item.parentId === category.id) }
  }
}
