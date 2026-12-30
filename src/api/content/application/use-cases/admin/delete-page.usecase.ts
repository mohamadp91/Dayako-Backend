import { type IPageRepository, PageNotFoundError } from '../../../domain'
import type { IDeletePage } from '../../interfaces'
export default class DeletePageUseCase implements IDeletePage {
  constructor(private readonly pages: IPageRepository) {}
  async execute(id: string): Promise<void> {
    if (!(await this.pages.delete(id))) throw new PageNotFoundError()
  }
}
