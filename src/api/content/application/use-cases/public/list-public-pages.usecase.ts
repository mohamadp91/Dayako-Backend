import type { IPageRepository, PageProps } from '../../../domain'
import type { IListPublicPages } from '../../interfaces'
export default class ListPublicPagesUseCase implements IListPublicPages {
  constructor(private readonly pages: IPageRepository) {}
  execute(): Promise<Pick<PageProps, 'slug' | 'title'>[]> {
    return this.pages.listPublished()
  }
}
