import {
  DiscountNotEditableError,
  DiscountNotFoundError,
  type ITimedDiscountRepository,
} from '../../../domain'
import type { IDeleteDiscount } from '../../interfaces'
export default class DeleteDiscountUseCase implements IDeleteDiscount {
  constructor(private readonly discounts: ITimedDiscountRepository) {}
  async execute(id: string) {
    const discount = await this.discounts.findById(id)
    if (!discount) throw new DiscountNotFoundError()
    discount.assertDeletable()
    if (!(await this.discounts.delete(id))) throw new DiscountNotEditableError()
  }
}
