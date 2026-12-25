import {
  Category,
  type CategoryInput,
  type ICategoryRepository,
  InvalidParentCategoryError,
} from '../../../domain'
import type { ICreateCategory } from '../../interfaces'

export default class CreateCategoryUseCase implements ICreateCategory {
  constructor(private readonly categories: ICategoryRepository) {}

  async execute(command: CategoryInput): Promise<Category> {
    if (command.parentId) {
      const parent = await this.categories.findById(command.parentId)
      if (!parent || parent.parentId) throw new InvalidParentCategoryError()
    }
    const category = Category.create(command)
    await this.categories.save(category)
    return category
  }
}
