import { type IPostCategoryRepository, PostCategoryNotFoundError } from '../../../domain'
import type { IDeletePostCategory } from '../../interfaces'
export default class DeletePostCategoryUseCase implements IDeletePostCategory {
  constructor(private readonly categories: IPostCategoryRepository) {}
  async execute(id: string): Promise<void> {
    if (!(await this.categories.delete(id))) throw new PostCategoryNotFoundError()
  }
}
