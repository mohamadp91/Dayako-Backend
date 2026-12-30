import { ConflictError, NotFoundError } from '@common/errors/app-error'

export class OrderNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.orders.orderNotFound', code: 'ORDERS_ORDER_NOT_FOUND' })
  }
}
export class AddressNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.orders.addressNotFound', code: 'ORDERS_ADDRESS_NOT_FOUND' })
  }
}
export class CartEmptyError extends ConflictError {
  constructor() {
    super({ message: 'errors.orders.cartEmpty', code: 'ORDERS_CART_EMPTY' })
  }
}
export class CartLimitError extends ConflictError {
  constructor() {
    super({ message: 'errors.orders.cartLimit', code: 'ORDERS_CART_LIMIT' })
  }
}
export class ItemUnavailableError extends ConflictError {
  constructor(productId?: string) {
    super({
      message: 'errors.orders.itemUnavailable',
      code: 'ORDERS_ITEM_UNAVAILABLE',
      details: productId ? { productId } : undefined,
    })
  }
}
export class CodNotAvailableError extends ConflictError {
  constructor() {
    super({ message: 'errors.orders.codNotAvailable', code: 'ORDERS_COD_NOT_AVAILABLE' })
  }
}
export class InvalidOrderTransitionError extends ConflictError {
  constructor() {
    super({ message: 'errors.orders.invalidTransition', code: 'ORDERS_INVALID_TRANSITION' })
  }
}
export class CannotCancelOrderError extends ConflictError {
  constructor() {
    super({ message: 'errors.orders.cannotCancel', code: 'ORDERS_CANNOT_CANCEL' })
  }
}
export class OrderConflictError extends ConflictError {
  constructor() {
    super({ message: 'errors.orders.concurrentChange', code: 'ORDERS_CONCURRENT_CHANGE' })
  }
}
export class OrderTotalTooLargeError extends ConflictError {
  constructor() {
    super({ message: 'errors.orders.totalTooLarge', code: 'ORDERS_TOTAL_TOO_LARGE' })
  }
}
export class PaymentMethodDisabledError extends ConflictError {
  constructor() {
    super({
      message: 'errors.orders.paymentMethodDisabled',
      code: 'ORDERS_PAYMENT_METHOD_DISABLED',
    })
  }
}
