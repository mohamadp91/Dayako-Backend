import {
  type IPageRepository,
  PageNotFoundError,
  type PagePatch,
  type PageProps,
} from '../../../domain'
import type { IUpdatePage } from '../../interfaces'
export default class UpdatePageUseCase implements IUpdatePage {
  constructor(private readonly pages: IPageRepository) {}
  async execute(id: string, patch: PagePatch): Promise<PageProps> {
    const page = await this.pages.findById(id)
    if (!page) throw new PageNotFoundError()
    page.update(patch, new Date())
    await this.pages.save(page)
    return page.toProps()
  }
}
