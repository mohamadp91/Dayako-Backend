import type { IFileStorage } from '@common/storage'

import { CategoryNotFoundError, type ICategoryRepository } from '../../../domain'
import type { IDeleteCategory } from '../../interfaces'

export default class DeleteCategoryUseCase implements IDeleteCategory {
  constructor(
    private readonly categories: ICategoryRepository,
    private readonly storage: IFileStorage,
  ) {}

  async execute(id: string): Promise<void> {
    const category = await this.categories.findById(id)
    if (!category || !(await this.categories.delete(id))) throw new CategoryNotFoundError()
    if (category.imageKey) await this.storage.delete(category.imageKey).catch(() => undefined)
  }
}
