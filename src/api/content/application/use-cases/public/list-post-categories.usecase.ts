import type { IPostCategoryRepository, PostCategoryProps } from '../../../domain'
import type { IListPostCategories } from '../../interfaces'
export default class ListPostCategoriesUseCase implements IListPostCategories {
  constructor(private readonly categories: IPostCategoryRepository) {}
  async execute(filter: { activeOnly: boolean }): Promise<PostCategoryProps[]> {
    return (await this.categories.list(filter)).map((category) => category.toProps())
  }
}
