import {
  type Category,
  type CategoryInput,
  CategoryNotFoundError,
  type ICategoryRepository,
  InvalidParentCategoryError,
} from '../../../domain'
import type { IUpdateCategory } from '../../interfaces'

export default class UpdateCategoryUseCase implements IUpdateCategory {
  constructor(private readonly categories: ICategoryRepository) {}

  async execute(id: string, command: Partial<CategoryInput>): Promise<Category> {
    const category = await this.categories.findById(id)
    if (!category) throw new CategoryNotFoundError()
    if (command.parentId) {
      const parent = await this.categories.findById(command.parentId)
      const invalid = !parent || parent.parentId || parent.id === id
      if (invalid || (await this.categories.hasChildren(id))) throw new InvalidParentCategoryError()
    }
    category.update(command, new Date())
    await this.categories.save(category)
    return category
  }
}
