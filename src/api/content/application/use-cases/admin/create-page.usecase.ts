import { ContentPage, type IPageRepository, type PageInput, type PageProps } from '../../../domain'
import type { ICreatePage } from '../../interfaces'
export default class CreatePageUseCase implements ICreatePage {
  constructor(private readonly pages: IPageRepository) {}
  async execute(command: PageInput): Promise<PageProps> {
    const page = ContentPage.create(command)
    await this.pages.save(page)
    return page.toProps()
  }
}
