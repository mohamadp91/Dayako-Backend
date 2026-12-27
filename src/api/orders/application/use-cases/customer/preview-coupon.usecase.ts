import { CartEmptyError, type ICartRepository } from '../../../domain'
import { buildCart } from '../../cart-view'
import type { CouponPreview, IPreviewCoupon } from '../../interfaces'
import type { ICouponService, IProductCatalog } from '../../ports'

export default class PreviewCouponUseCase implements IPreviewCoupon {
  constructor(
    private readonly carts: ICartRepository,
    private readonly catalog: IProductCatalog,
    private readonly coupons: ICouponService,
  ) {}
  async execute(userId: string, code: string): Promise<CouponPreview> {
    const cart = await buildCart(await this.carts.lines(userId), this.catalog)
    if (cart.itemsTotal === 0) throw new CartEmptyError()
    const quote = await this.coupons.quote({ code, userId, itemsTotal: cart.itemsTotal })
    return {
      code: quote.code,
      discount: quote.discount,
      itemsTotal: cart.itemsTotal,
      itemsTotalAfterDiscount: cart.itemsTotal - quote.discount,
    }
  }
}
