import { type IPageRepository, PageNotFoundError, type PageProps } from '../../../domain'
import type { IGetPage } from '../../interfaces'
export default class GetPageUseCase implements IGetPage {
  constructor(private readonly pages: IPageRepository) {}
  async execute(id: string): Promise<PageProps> {
    const page = await this.pages.findById(id)
    if (!page) throw new PageNotFoundError()
    return page.toProps()
  }
}
