import {
  CartLimitError,
  type ICartRepository,
  ItemUnavailableError,
  MAX_CART_ITEMS,
  MAX_ITEM_QUANTITY,
} from '../../../domain'
import { buildCart, type CartView } from '../../cart-view'
import type {
  IAddCartItem,
  IClearCart,
  IGetCart,
  IRemoveCartItem,
  ISetCartItem,
} from '../../interfaces'
import type { IProductCatalog } from '../../ports'

export class GetCartUseCase implements IGetCart {
  constructor(
    private readonly carts: ICartRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(userId: string): Promise<CartView> {
    return buildCart(await this.carts.lines(userId), this.catalog)
  }
}
export class AddCartItemUseCase implements IAddCartItem {
  constructor(
    private readonly carts: ICartRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(userId: string, productId: string, quantity: number) {
    if (!(await this.catalog.lookup([productId])).length) throw new ItemUnavailableError(productId)
    if (
      (await this.carts.add(userId, productId, quantity, {
        maxQuantity: MAX_ITEM_QUANTITY,
        maxDistinct: MAX_CART_ITEMS,
      })) === 'limit'
    )
      throw new CartLimitError()
    return buildCart(await this.carts.lines(userId), this.catalog)
  }
}
export class SetCartItemUseCase implements ISetCartItem {
  constructor(
    private readonly carts: ICartRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(userId: string, productId: string, quantity: number) {
    if (!(await this.catalog.lookup([productId])).length) throw new ItemUnavailableError(productId)
    if (
      (await this.carts.set(userId, productId, quantity, {
        maxQuantity: MAX_ITEM_QUANTITY,
        maxDistinct: MAX_CART_ITEMS,
      })) === 'limit'
    )
      throw new CartLimitError()
    return buildCart(await this.carts.lines(userId), this.catalog)
  }
}
export class RemoveCartItemUseCase implements IRemoveCartItem {
  constructor(
    private readonly carts: ICartRepository,
    private readonly catalog: IProductCatalog,
  ) {}
  async execute(userId: string, productId: string) {
    await this.carts.remove(userId, productId)
    return buildCart(await this.carts.lines(userId), this.catalog)
  }
}
export class ClearCartUseCase implements IClearCart {
  constructor(private readonly carts: ICartRepository) {}
  execute(userId: string) {
    return this.carts.clear(userId)
  }
}
