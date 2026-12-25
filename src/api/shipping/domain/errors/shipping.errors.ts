import { ConflictError, NotFoundError } from '@common/errors/app-error'

export class CourierNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.shipping.courierNotFound', code: 'SHIPPING_COURIER_NOT_FOUND' })
  }
}
export class CourierInactiveError extends ConflictError {
  constructor() {
    super({ message: 'errors.shipping.courierInactive', code: 'SHIPPING_COURIER_INACTIVE' })
  }
}
