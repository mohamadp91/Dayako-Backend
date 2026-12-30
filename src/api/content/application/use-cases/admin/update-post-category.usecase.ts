import {
  type IPostCategoryRepository,
  PostCategoryNotFoundError,
  type PostCategoryPatch,
  type PostCategoryProps,
} from '../../../domain'
import type { IUpdatePostCategory } from '../../interfaces'
export default class UpdatePostCategoryUseCase implements IUpdatePostCategory {
  constructor(private readonly categories: IPostCategoryRepository) {}
  async execute(id: string, patch: PostCategoryPatch): Promise<PostCategoryProps> {
    const category = await this.categories.findById(id)
    if (!category) throw new PostCategoryNotFoundError()
    category.update(patch, new Date())
    await this.categories.save(category)
    return category.toProps()
  }
}
