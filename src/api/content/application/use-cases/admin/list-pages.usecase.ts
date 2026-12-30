import type { IPageRepository, PageProps } from '../../../domain'
import type { IListPages } from '../../interfaces'
export default class ListPagesUseCase implements IListPages {
  constructor(private readonly pages: IPageRepository) {}
  async execute(): Promise<PageProps[]> {
    return (await this.pages.listAll()).map((page) => page.toProps())
  }
}
