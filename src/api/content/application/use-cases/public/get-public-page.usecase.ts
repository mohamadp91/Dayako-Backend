import { type IPageRepository, PageNotFoundError, type PageProps } from '../../../domain'
import type { IGetPublicPage } from '../../interfaces'
export default class GetPublicPageUseCase implements IGetPublicPage {
  constructor(private readonly pages: IPageRepository) {}
  async execute(slug: string): Promise<PageProps> {
    const page = (await this.pages.findBySlug(slug))?.toProps()
    if (!page?.isPublished) throw new PageNotFoundError()
    return page
  }
}
