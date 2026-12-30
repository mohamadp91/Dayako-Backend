import {
  type IPostCategoryRepository,
  PostCategory,
  type PostCategoryInput,
  type PostCategoryProps,
} from '../../../domain'
import type { ICreatePostCategory } from '../../interfaces'
export default class CreatePostCategoryUseCase implements ICreatePostCategory {
  constructor(private readonly categories: IPostCategoryRepository) {}
  async execute(command: PostCategoryInput): Promise<PostCategoryProps> {
    const category = PostCategory.create(command)
    await this.categories.save(category)
    return category.toProps()
  }
}
